package io.lk.relay.service

import android.annotation.SuppressLint
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import io.lk.relay.core.EdgeHandleGeometry
import io.lk.relay.core.EdgeHandleGeometry.HandleSpec
import io.lk.relay.core.EdgeHandleGeometry.Side
import io.lk.relay.data.RelayController
import io.lk.relay.data.RelayPrefs
import io.lk.relay.ui.RelayIntents

/**
 * Foreground service that draws translucent glass grab pills along the lower
 * left / right edges (above the navigation bar, clear of the bottom-center
 * Circle to Search zone). Swiping a pill upward opens [io.lk.relay.ui.QuickSendActivity].
 */
class EdgeHandleService : Service() {
    private lateinit var wm: WindowManager
    private val views = ArrayList<View>()
    private var prefs: RelayPrefs? = null

    override fun onCreate() {
        super.onCreate()
        RelayController.init(this)
        prefs = RelayController.prefs
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = RelayNotifications.buildServiceNotification(this)
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                ServiceCompat.startForeground(
                    this,
                    io.lk.relay.data.RelayConfig.NOTIFICATION_ID_SERVICE,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
                )
            } else {
                startForeground(io.lk.relay.data.RelayConfig.NOTIFICATION_ID_SERVICE, notification)
            }
        } catch (_: Exception) {
        }
        if (canOverlay()) attachHandles() else stopSelf()
        return START_STICKY
    }

    private fun canOverlay(): Boolean = Settings.canDrawOverlays(this)

    override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {
        super.onConfigurationChanged(newConfig)
        attachHandles()
    }

    private fun screenMetrics(): Triple<Float, Float, Float> {
        val density = resources.displayMetrics.density
        val bounds = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            wm.currentWindowMetrics.bounds
        } else {
            @Suppress("DEPRECATION")
            android.graphics.Rect(0, 0, resources.displayMetrics.widthPixels, resources.displayMetrics.heightPixels)
        }
        val insets = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val wi = wm.currentWindowMetrics.windowInsets.getInsets(android.view.WindowInsets.Type.navigationBars())
            (insetsBottom(wi)) / density
        } else {
            val resId = resources.getIdentifier("navigation_bar_height", "dimen", "android")
            if (resId > 0) resources.getDimensionPixelSize(resId) / density else 0f
        }
        return Triple(bounds.width() / density, bounds.height() / density, insets)
    }

    private fun insetsBottom(insets: android.graphics.Insets): Int = insets.bottom

    private fun attachHandles() {
        detachHandles()
        if (!canOverlay()) return
        val p = prefs ?: return
        val spec = p.handleSpec()
        val (wDp, hDp, bottomInsetDp) = screenMetrics()
        val density = resources.displayMetrics.density
        val rects = EdgeHandleGeometry.rects(spec, wDp, hDp, bottomInsetDp)
        for (rect in rects) {
            val view = EdgePillView(this, rect.side, EdgeHandleGeometry.restAlpha(spec)) { triggerQuickSend() }
            val lp = WindowManager.LayoutParams(
                (rect.wDp * density).toInt().coerceAtLeast(1),
                (rect.hDp * density).toInt().coerceAtLeast(1),
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                    WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                android.graphics.PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.START
                x = (rect.xDp * density).toInt()
                y = (rect.yDp * density).toInt()
            }
            try {
                wm.addView(view, lp)
                views += view
            } catch (_: Exception) {
            }
        }
    }

    private fun detachHandles() {
        for (v in views) {
            try {
                wm.removeView(v)
            } catch (_: Exception) {
            }
        }
        views.clear()
    }

    private var lastTrigger = 0L

    private fun triggerQuickSend() {
        val now = System.currentTimeMillis()
        if (now - lastTrigger < 900) return
        lastTrigger = now
        try {
            startActivity(RelayIntents.quickSendIntent(this, "edge"))
        } catch (_: Exception) {
        }
    }

    override fun onDestroy() {
        detachHandles()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        fun start(context: Context) {
            try {
                ContextCompat.startForegroundService(context, Intent(context, EdgeHandleService::class.java))
            } catch (_: Exception) {
            }
        }

        fun stop(context: Context) {
            try {
                context.stopService(Intent(context, EdgeHandleService::class.java))
            } catch (_: Exception) {
            }
        }
    }
}

/**
 * One translucent glass pill. Drawn with a soft white gradient, a luminous hairline
 * and an inner glow; swiping up past the threshold fires [onTrigger] with a haptic tick.
 */
@SuppressLint("ViewConstructor")
class EdgePillView(
    context: Context,
    private val side: Side,
    private val restAlpha: Float,
    private val onTrigger: () -> Unit
) : View(context) {
    private val density = resources.displayMetrics.density
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG)
    private val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 1.1f * density
        color = Color.argb(150, 255, 255, 255)
    }
    private val glow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 3.5f * density
        color = Color.argb(40, 140, 240, 255)
    }
    private val rect = RectF()
    private val path = Path()
    private var downX = 0f
    private var downY = 0f
    private var active = false
    private var tracking = false

    init {
        alpha = restAlpha
        isClickable = true
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        val inset = 2.0f * density
        rect.set(inset, inset, w - inset, h - inset)
        val r = w / 2f
        path.reset()
        path.addRoundRect(rect, r, r, Path.Direction.CW)
        fill.shader = LinearGradient(
            0f, 0f, w.toFloat(), h.toFloat(),
            intArrayOf(Color.argb(210, 255, 255, 255), Color.argb(90, 190, 235, 255), Color.argb(150, 255, 255, 255)),
            floatArrayOf(0f, 0.55f, 1f),
            Shader.TileMode.CLAMP
        )
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        canvas.drawPath(path, glow)
        canvas.drawPath(path, fill)
        canvas.drawPath(path, stroke)
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                tracking = true
                active = true
                downX = event.rawX
                downY = event.rawY
                animate().alpha(1f).setDuration(120).start()
                scaleX = 1.06f
                scaleY = 1.02f
                return true
            }
            MotionEvent.ACTION_MOVE -> {
                if (!tracking) return true
                val dxDp = (event.rawX - downX) / density
                val dyDp = (event.rawY - downY) / density
                if (dyDp < 0f) translationY = (dyDp * density * 0.35f).coerceAtLeast(-18f * density)
                if (EdgeHandleGeometry.swipeTriggered(side, 0f, 0f, dxDp, dyDp)) {
                    tracking = false
                    performHapticFeedback(HapticFeedbackConstants.CONFIRM)
                    resetVisual()
                    onTrigger()
                }
                return true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                tracking = false
                resetVisual()
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun resetVisual() {
        active = false
        animate().alpha(restAlpha).translationY(0f).setDuration(280).start()
        scaleX = 1f
        scaleY = 1f
    }
}

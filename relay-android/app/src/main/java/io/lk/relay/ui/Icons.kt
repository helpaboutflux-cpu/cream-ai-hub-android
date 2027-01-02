package io.lk.relay.ui

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.PathData
import androidx.compose.ui.unit.dp

/**
 * Crisp custom line icons (SVG-style vector paths) drawn for Relay.
 * No emoji and no third-party icon fonts anywhere in the UI.
 */
object RelayIcons {
    private fun icon(name: String, fill: (PathBuilder.() -> Unit)? = null, stroke: (PathBuilder.() -> Unit)? = null, strokeWidth: Float = 1.8f): ImageVector {
        val b = ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f)
        if (fill != null) {
            b.addPath(PathData(fill), fill = SolidColor(Color.White), stroke = null, strokeLineWidth = 0f)
        }
        if (stroke != null) {
            b.addPath(
                PathData(stroke),
                fill = null,
                stroke = SolidColor(Color.White),
                strokeLineWidth = strokeWidth,
                strokeLineCap = StrokeCap.Round,
                strokeLineJoin = StrokeJoin.Round
            )
        }
        return b.build()
    }

    val Send: ImageVector by lazy {
        icon("send", stroke = {
            moveTo(12f, 19.5f); lineTo(12f, 4.5f)
            moveTo(5.5f, 11f); lineTo(12f, 4.5f); lineTo(18.5f, 11f)
        })
    }

    val Devices: ImageVector by lazy {
        icon("devices", stroke = {
            moveTo(3f, 5.5f); lineTo(15f, 5.5f); lineTo(15f, 14f); lineTo(3f, 14f); close()
            moveTo(7f, 18f); lineTo(12f, 18f)
            moveTo(17f, 9f); lineTo(21f, 9f); lineTo(21f, 19.5f); lineTo(17f, 19.5f); close()
            moveTo(18.6f, 17.4f); lineTo(19.4f, 17.4f)
        })
    }

    val History: ImageVector by lazy {
        icon("history", stroke = {
            moveTo(4f, 12f); arcTo(8f, 8f, 0f, isMoreThanHalf = true, isPositiveArc = true, 5.2f, 17.6f)
            moveTo(4f, 17.5f); lineTo(4f, 13.5f); lineTo(8f, 13.5f)
            moveTo(12f, 8f); lineTo(12f, 12.4f); lineTo(15.4f, 14.4f)
        })
    }

    val Sliders: ImageVector by lazy {
        icon("sliders", stroke = {
            moveTo(4f, 7f); lineTo(20f, 7f)
            moveTo(4f, 12f); lineTo(20f, 12f)
            moveTo(4f, 17f); lineTo(20f, 17f)
            moveTo(9f, 7f); lineTo(9f, 7f)
            moveTo(8.2f, 7f); arcTo(0.8f, 0.8f, 0f, true, true, 9.8f, 7f); arcTo(0.8f, 0.8f, 0f, true, true, 8.2f, 7f)
            moveTo(14.2f, 12f); arcTo(0.8f, 0.8f, 0f, true, true, 15.8f, 12f); arcTo(0.8f, 0.8f, 0f, true, true, 14.2f, 12f)
            moveTo(7.2f, 17f); arcTo(0.8f, 0.8f, 0f, true, true, 8.8f, 17f); arcTo(0.8f, 0.8f, 0f, true, true, 7.2f, 17f)
        })
    }

    val Link: ImageVector by lazy {
        icon("link", stroke = {
            moveTo(10f, 14f)
            curveTo(10.9f, 15.1f, 12.5f, 15.2f, 13.6f, 14.3f)
            lineTo(17.6f, 10.3f)
            curveTo(18.7f, 9.2f, 18.7f, 7.5f, 17.6f, 6.4f)
            curveTo(16.5f, 5.3f, 14.8f, 5.3f, 13.7f, 6.4f)
            lineTo(12.2f, 7.9f)
            moveTo(14f, 10f)
            curveTo(13.1f, 8.9f, 11.5f, 8.8f, 10.4f, 9.7f)
            lineTo(6.4f, 13.7f)
            curveTo(5.3f, 14.8f, 5.3f, 16.5f, 6.4f, 17.6f)
            curveTo(7.5f, 18.7f, 9.2f, 18.7f, 10.3f, 17.6f)
            lineTo(11.8f, 16.1f)
        })
    }

    val TextLines: ImageVector by lazy {
        icon("text", stroke = {
            moveTo(5f, 6.5f); lineTo(19f, 6.5f)
            moveTo(5f, 11.5f); lineTo(19f, 11.5f)
            moveTo(5f, 16.5f); lineTo(14f, 16.5f)
        })
    }

    val File: ImageVector by lazy {
        icon("file", stroke = {
            moveTo(6.5f, 3.5f); lineTo(13.5f, 3.5f); lineTo(18f, 8f); lineTo(18f, 20.5f); lineTo(6.5f, 20.5f); close()
            moveTo(13.5f, 3.5f); lineTo(13.5f, 8f); lineTo(18f, 8f)
            moveTo(9.5f, 13f); lineTo(15f, 13f)
            moveTo(9.5f, 16.5f); lineTo(13f, 16.5f)
        })
    }

    val Clipboard: ImageVector by lazy {
        icon("clipboard", stroke = {
            moveTo(8.5f, 5f); lineTo(6f, 5f); lineTo(6f, 20f); lineTo(18f, 20f); lineTo(18f, 5f); lineTo(15.5f, 5f)
            moveTo(9f, 5f); lineTo(9f, 3.2f); lineTo(15f, 3.2f); lineTo(15f, 5f); lineTo(15f, 6.8f); lineTo(9f, 6.8f); close()
            moveTo(9f, 12f); lineTo(15f, 12f)
            moveTo(9f, 15.5f); lineTo(13f, 15.5f)
        })
    }

    val Copy: ImageVector by lazy {
        icon("copy", stroke = {
            moveTo(9f, 9f); lineTo(19f, 9f); lineTo(19f, 19.5f); lineTo(9f, 19.5f); close()
            moveTo(5f, 15f); lineTo(5f, 4.5f); lineTo(15f, 4.5f)
        })
    }

    val Resend: ImageVector by lazy {
        icon("resend", stroke = {
            moveTo(20f, 12f); arcTo(8f, 8f, 0f, isMoreThanHalf = true, isPositiveArc = true, 17.2f, 6.2f)
            moveTo(20f, 4.2f); lineTo(20f, 8.2f); lineTo(16f, 8.2f)
            moveTo(12f, 8.5f); lineTo(12f, 15.5f)
            moveTo(8.8f, 12f); lineTo(12f, 8.6f); lineTo(15.2f, 12f)
        })
    }

    val Check: ImageVector by lazy {
        icon("check", stroke = {
            moveTo(5f, 12.5f); lineTo(10f, 17.5f); lineTo(19f, 7f)
        }, strokeWidth = 2.1f)
    }

    val ChevronRight: ImageVector by lazy {
        icon("chevron", stroke = {
            moveTo(9.5f, 5.5f); lineTo(16f, 12f); lineTo(9.5f, 18.5f)
        })
    }

    val Close: ImageVector by lazy {
        icon("close", stroke = {
            moveTo(6f, 6f); lineTo(18f, 18f)
            moveTo(18f, 6f); lineTo(6f, 18f)
        })
    }

    val Lock: ImageVector by lazy {
        icon("lock", stroke = {
            moveTo(6f, 11f); lineTo(18f, 11f); lineTo(18f, 20f); lineTo(6f, 20f); close()
            moveTo(8.5f, 11f); lineTo(8.5f, 8f); curveTo(8.5f, 5.4f, 10.2f, 4f, 12f, 4f); curveTo(13.8f, 4f, 15.5f, 5.4f, 15.5f, 8f); lineTo(15.5f, 11f)
            moveTo(12f, 14.5f); lineTo(12f, 16.5f)
        })
    }

    val Logout: ImageVector by lazy {
        icon("logout", stroke = {
            moveTo(10f, 4.5f); lineTo(5f, 4.5f); lineTo(5f, 19.5f); lineTo(10f, 19.5f)
            moveTo(14.5f, 8f); lineTo(19f, 12f); lineTo(14.5f, 16f)
            moveTo(19f, 12f); lineTo(9.5f, 12f)
        })
    }

    val User: ImageVector by lazy {
        icon("user", stroke = {
            moveTo(12f, 11.5f); arcTo(4f, 4f, 0f, true, true, 12.01f, 11.5f)
            moveTo(4.5f, 20f); curveTo(5.2f, 16.3f, 8.2f, 14.5f, 12f, 14.5f); curveTo(15.8f, 14.5f, 18.8f, 16.3f, 19.5f, 20f)
        })
    }

    val Tablet: ImageVector by lazy {
        icon("tablet", stroke = {
            moveTo(5f, 3.5f); lineTo(19f, 3.5f); lineTo(19f, 20.5f); lineTo(5f, 20.5f); close()
            moveTo(10.5f, 18f); lineTo(13.5f, 18f)
        })
    }

    val Phone: ImageVector by lazy {
        icon("phone", stroke = {
            moveTo(7.5f, 3f); lineTo(16.5f, 3f); lineTo(16.5f, 21f); lineTo(7.5f, 21f); close()
            moveTo(10.5f, 18.2f); lineTo(13.5f, 18.2f)
        })
    }

    val Laptop: ImageVector by lazy {
        icon("laptop", stroke = {
            moveTo(5f, 5.5f); lineTo(19f, 5.5f); lineTo(19f, 15f); lineTo(5f, 15f); close()
            moveTo(3f, 18.5f); lineTo(21f, 18.5f)
        })
    }

    val Tv: ImageVector by lazy {
        icon("tv", stroke = {
            moveTo(4f, 6f); lineTo(20f, 6f); lineTo(20f, 17f); lineTo(4f, 17f); close()
            moveTo(9f, 20.5f); lineTo(12f, 17f); lineTo(15f, 20.5f)
        })
    }

    val Wave: ImageVector by lazy {
        icon("wave", stroke = {
            moveTo(12f, 14f); arcTo(2f, 2f, 0f, true, true, 12.01f, 14f)
            moveTo(7.8f, 12f); curveTo(8.4f, 9.6f, 9.9f, 8.4f, 12f, 8.4f); curveTo(14.1f, 8.4f, 15.6f, 9.6f, 16.2f, 12f)
            moveTo(4.6f, 11.2f); curveTo(5.4f, 6.7f, 8.2f, 4.4f, 12f, 4.4f); curveTo(15.8f, 4.4f, 18.6f, 6.7f, 19.4f, 11.2f)
        })
    }

    val Shield: ImageVector by lazy {
        icon("shield", stroke = {
            moveTo(12f, 3f); lineTo(19f, 5.8f); lineTo(19f, 11.5f)
            curveTo(19f, 15.8f, 16.2f, 19.1f, 12f, 21f)
            curveTo(7.8f, 19.1f, 5f, 15.8f, 5f, 11.5f)
            lineTo(5f, 5.8f); close()
            moveTo(8.8f, 12f); lineTo(11.2f, 14.4f); lineTo(15.4f, 9.8f)
        })
    }

    val Edit: ImageVector by lazy {
        icon("edit", stroke = {
            moveTo(4.5f, 19.5f); lineTo(5.3f, 15.8f); lineTo(15.6f, 5.5f); lineTo(18.5f, 8.4f); lineTo(8.2f, 18.7f); close()
            moveTo(13.8f, 7.3f); lineTo(16.7f, 10.2f)
        })
    }

    val Power: ImageVector by lazy {
        icon("power", stroke = {
            moveTo(12f, 3.5f); lineTo(12f, 11.5f)
            moveTo(7.2f, 6.6f); curveTo(5.2f, 8.1f, 4f, 10.4f, 4f, 13f); curveTo(4f, 17.4f, 7.6f, 20.5f, 12f, 20.5f); curveTo(16.4f, 20.5f, 20f, 17.4f, 20f, 13f); curveTo(20f, 10.4f, 18.8f, 8.1f, 16.8f, 6.6f)
        })
    }

    val Download: ImageVector by lazy {
        icon("download", stroke = {
            moveTo(12f, 4f); lineTo(12f, 15f)
            moveTo(7.8f, 11f); lineTo(12f, 15.2f); lineTo(16.2f, 11f)
            moveTo(4.5f, 19.5f); lineTo(19.5f, 19.5f)
        })
    }

    val OpenExternal: ImageVector by lazy {
        icon("open", stroke = {
            moveTo(13f, 4.5f); lineTo(19.5f, 4.5f); lineTo(19.5f, 11f)
            moveTo(19.5f, 4.5f); lineTo(10.5f, 13.5f)
            moveTo(10f, 6f); lineTo(5f, 6f); lineTo(5f, 19f); lineTo(18f, 19f); lineTo(18f, 14f)
        })
    }
}

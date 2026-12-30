package com.lkgroup.lkaccount

import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lkgroup.lkaccount.ui.HomeScreen
import com.lkgroup.lkaccount.ui.InfoScreen
import com.lkgroup.lkaccount.ui.LkWordmark
import com.lkgroup.lkaccount.ui.LoginScreen
import com.lkgroup.lkaccount.ui.PairScreen
import com.lkgroup.lkaccount.ui.SecurityScreen
import com.lkgroup.lkaccount.ui.ServicesScreen
import com.lkgroup.lkaccount.ui.theme.LkColors
import com.lkgroup.lkaccount.ui.theme.LkTheme

class MainActivity : ComponentActivity() {
    private val vm: AccountViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
        )
        super.onCreate(savedInstanceState)
        handleIntent(intent)
        setContent {
            LkTheme {
                LkApp(vm)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(intent: Intent?) {
        val data = intent?.data ?: return
        if (data.scheme.equals("lkid", ignoreCase = true)) {
            vm.submitExternalLink(data.toString())
        }
    }
}

private data class TabItem(val id: String, val label: String, val icon: ImageVector)

private val TABS = listOf(
    TabItem("home", "홈", Icons.Outlined.Home),
    TabItem("services", "서비스", Icons.Outlined.Sync),
    TabItem("security", "보안", Icons.Outlined.Shield),
    TabItem("info", "안내", Icons.Outlined.Info)
)

@Composable
fun LkApp(vm: AccountViewModel) {
    val state by vm.state.collectAsStateWithLifecycle()
    val lifecycleOwner = LocalLifecycleOwner.current

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> vm.onForeground()
                Lifecycle.Event.ON_STOP -> vm.onBackground()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    var route by rememberSaveable { mutableStateOf("main") } // main | pair | info
    var tab by rememberSaveable { mutableStateOf("home") }
    var securitySub by rememberSaveable { mutableStateOf<String?>(null) }
    var handledOpen by rememberSaveable { mutableIntStateOf(0) }

    LaunchedEffect(state.pair.openRequested) {
        if (state.pair.openRequested > handledOpen) {
            handledOpen = state.pair.openRequested
            route = "pair"
        }
    }

    val loggedIn = state.session != null

    LaunchedEffect(loggedIn) {
        if (!loggedIn) securitySub = null
    }

    BackHandler(enabled = route != "main" || (tab == "security" && securitySub != null)) {
        if (route == "pair") vm.resetPair()
        when {
            route != "main" -> route = "main"
            tab == "security" && securitySub != null -> securitySub = null
        }
    }

    when {
        route == "pair" -> PairScreen(
            state = state,
            vm = vm,
            onBack = {
                vm.resetPair()
                route = if (loggedIn) "main" else "main"
            },
            onDone = {
                vm.clearPairOutcome()
                route = "main"
                tab = "home"
            }
        )

        !loggedIn && route == "info" -> InfoScreen(
            state = state,
            onBack = { route = "main" }
        )

        !loggedIn -> LoginScreen(
            state = state,
            vm = vm,
            onOpenPair = {
                vm.requestOpenPair()
                route = "pair"
            },
            onOpenInfo = { route = "info" }
        )

        else -> MainTabs(
            state = state,
            vm = vm,
            tab = tab,
            securitySub = securitySub,
            onTab = { newTab ->
                tab = newTab
                if (newTab != "security") securitySub = null
            },
            onOpenSub = { key ->
                tab = "security"
                securitySub = key
            },
            onCloseSub = { securitySub = null },
            onOpenPair = {
                vm.requestOpenPair()
                route = "pair"
            }
        )
    }
}

@Composable
private fun MainTabs(
    state: LkUiState,
    vm: AccountViewModel,
    tab: String,
    securitySub: String?,
    onTab: (String) -> Unit,
    onOpenSub: (String) -> Unit,
    onCloseSub: () -> Unit,
    onOpenPair: () -> Unit
) {
    Scaffold(
        containerColor = LkColors.Bg,
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        topBar = { LkTopBar(onQr = onOpenPair) },
        bottomBar = { LkBottomBar(tab = tab, onTab = onTab) }
    ) { inner ->
        Box(Modifier.fillMaxSize().padding(inner)) {
            AnimatedContent(
                targetState = tab,
                transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) },
                label = "tabContent"
            ) { current ->
                when (current) {
                    "home" -> HomeScreen(state = state, vm = vm, onTab = onTab, onOpenPair = onOpenPair)
                    "services" -> ServicesScreen(state = state, vm = vm)
                    "security" -> SecurityScreen(
                        state = state,
                        vm = vm,
                        subKey = securitySub,
                        onOpenSub = onOpenSub,
                        onCloseSub = onCloseSub
                    )
                    else -> InfoScreen(state = state, onBack = null)
                }
            }
        }
    }
}

@Composable
private fun LkTopBar(onQr: () -> Unit) {
    Surface(color = LkColors.Bg) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(start = 20.dp, end = 8.dp, top = 10.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            LkWordmark(21.sp)
            Spacer(Modifier.weight(1f))
            IconButton(onClick = onQr, modifier = Modifier.size(42.dp)) {
                Icon(
                    imageVector = Icons.Outlined.QrCodeScanner,
                    contentDescription = "QR 기기 승인",
                    tint = LkColors.Ink,
                    modifier = Modifier.size(22.dp)
                )
            }
        }
    }
}

@Composable
private fun LkBottomBar(tab: String, onTab: (String) -> Unit) {
    Surface(color = LkColors.Surface, shadowElevation = 12.dp) {
        Column {
            Box(Modifier.fillMaxWidth().height(1.dp).background(LkColors.Line))
            Row(Modifier.fillMaxWidth().navigationBarsPadding().height(62.dp)) {
                TABS.forEach { item ->
                    val selected = tab == item.id
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null
                            ) { onTab(item.id) },
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Box(
                            Modifier
                                .width(22.dp)
                                .height(3.dp)
                                .clip(RoundedCornerShape(2.dp))
                                .background(if (selected) LkColors.Gold else Color.Transparent)
                        )
                        Spacer(Modifier.height(6.dp))
                        Icon(
                            imageVector = item.icon,
                            contentDescription = item.label,
                            tint = if (selected) LkColors.Ink else LkColors.Muted,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(Modifier.height(3.dp))
                        Text(
                            text = item.label,
                            color = if (selected) LkColors.Ink else LkColors.Muted,
                            fontSize = 11.sp,
                            fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.SemiBold
                        )
                    }
                }
            }
        }
    }
}

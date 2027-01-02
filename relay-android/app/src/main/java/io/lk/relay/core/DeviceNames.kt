package io.lk.relay.core

/**
 * Turns raw `Build.MODEL` strings and user-entered labels into friendly,
 * short device names (e.g. SM-S942N → Galaxy S26, SM-X930 → Tab S11 Ultra).
 */
object DeviceNames {
    private val TABLE: List<Pair<Regex, String>> = listOf(
        Regex("^SM-S94[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S26",
        Regex("^SM-S93[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S25",
        Regex("^SM-S92[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S24",
        Regex("^SM-F96[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy Z Fold",
        Regex("^SM-F95[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy Z Fold",
        Regex("^SM-F7[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy Z Flip",
        Regex("^SM-X93[0-9].*", RegexOption.IGNORE_CASE) to "Tab S11 Ultra",
        Regex("^SM-X92[0-9].*", RegexOption.IGNORE_CASE) to "Tab S11",
        Regex("^SM-X91[0-9].*", RegexOption.IGNORE_CASE) to "Tab S10",
        Regex("^SM-X8[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Tab S9",
        Regex("^SM-A3[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy A",
        Regex("^SM-A5[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy A"
    )

    /** Friendly name from a model string; unknown models are tidied, never invented. */
    fun friendly(model: String): String {
        val m = model.trim()
        if (m.isEmpty()) return "기기"
        for ((rx, name) in TABLE) if (rx.matches(m)) return name
        return sanitize(m)
    }

    /** Strip control characters and collapse spaces; cap at 32 chars. */
    fun sanitize(input: String): String =
        input.replace(Regex("[\\u0000-\\u001F\\u007F]"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
            .take(32)

    /** Platform guess from the model string (tablets get the tablet label). */
    fun platformFor(model: String): String {
        val m = model.uppercase()
        return if (m.startsWith("SM-X") || m.startsWith("SM-T")) "tablet" else "android"
    }
}

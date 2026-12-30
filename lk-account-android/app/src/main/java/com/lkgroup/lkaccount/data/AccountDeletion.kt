package com.lkgroup.lkaccount.data

/**
 * 인라인 계정 탈퇴 흐름의 순수 Kotlin 규칙.
 *
 * 서버 호출은 AccountViewModel · LkApi 가 맡고(`POST /functions/v1/delete-account`),
 * 여기서는 본인 이메일 확인과 실패 문구만 다룬다. 200 응답을 받았을 때만 삭제 완료로 본다.
 */
object AccountDeletion {
    const val NOT_DEPLOYED_MESSAGE =
        "계정 삭제 서버 함수(delete-account)가 아직 배포되지 않았거나 연결되지 않았습니다."

    const val WARNING =
        "탈퇴하면 LK 계정과 연동된 서비스 데이터(user_sync_data 등)가 영구 삭제되며 되돌릴 수 없습니다."

    const val SUCCESS_NOTICE =
        "LK 계정이 삭제되었습니다. 연동된 서비스 데이터와 계정이 영구 삭제되었습니다."

    /** 입력한 이메일이 현재 로그인한 계정의 이메일과 같은지(대소문자 무시, 앞뒤 공백 무시). */
    fun confirmMatches(accountEmail: String, input: String): Boolean {
        val a = accountEmail.trim()
        val b = input.trim()
        return a.isNotEmpty() && b.isNotEmpty() && a.equals(b, ignoreCase = true)
    }

    /** 200 이 아닌 응답·네트워크 오류를 정직한 한국어 안내로 바꾼다. */
    fun failureMessage(error: ApiError?): String {
        if (error == null) return NOT_DEPLOYED_MESSAGE
        val m = ((error.code ?: "") + " " + error.message).lowercase()
        val notDeployed = error.status == 0 || error.status == 404 || error.status == 405 || error.status == 501 ||
            m.contains("not found") || m.contains("not_found") || m.contains("does not exist") ||
            m.contains("server_not_configured") || m.contains("failed to send a request") ||
            m.contains("function")
        return when {
            notDeployed -> NOT_DEPLOYED_MESSAGE + " 서버 함수를 배포하면 이 화면에서 바로 탈퇴할 수 있습니다."
            error.status == 401 -> "로그인이 만료되어 계정을 삭제하지 못했습니다. 다시 로그인한 뒤 시도해 주세요."
            m.contains("email_mismatch") -> "이메일 확인이 일치하지 않아 계정을 삭제하지 못했습니다. 본인 이메일을 정확히 입력해 주세요."
            else -> "계정을 삭제하지 못했습니다. (HTTP ${error.status}) 잠시 뒤 다시 시도해 주세요."
        }
    }
}

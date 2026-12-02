// シリアルコード認証・ユーザー状態管理モジュール
const STORAGE_KEY_USER = 'beauty_exam_user';

// シリアルコードでログイン/アカウント作成（氏名なし・固有コード運用）
async function loginWithSerialCode(serialCode) {
  const supabase = getSupabaseClient();
  const cleanCode = serialCode.trim().toUpperCase();

  // 1〜3. シリアルコード検証・ユーザー登録・利用回数加算をRPCに集約
  const { data: rpcData, error: rpcErr } = await supabase.rpc('login_student_serial_code', {
    p_code: cleanCode
  });

  if (rpcErr || !Array.isArray(rpcData) || rpcData.length === 0) {
    return {
      success: false,
      message: (rpcErr && rpcErr.message) || 'ログインに失敗しました。'
    };
  }

  const userData = rpcData[0];

  // 4. ブラウザにログインセッションを保持
  const sessionUser = {
    id: userData.id,
    serial_code: userData.serial_code || cleanCode,
    student_name: userData.student_name,
    school_name: userData.school_name,
    role: userData.role
  };
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
}

// 現在のログインユーザーを取得
function getCurrentUser() {
  const data = localStorage.getItem(STORAGE_KEY_USER);
  return data ? JSON.parse(data) : null;
}

// ログアウト処理 (遷移先を絶対パス /master/index.html に統一)
function logout() {
  localStorage.removeItem(STORAGE_KEY_USER);
  window.location.href = '/master/index.html';
}

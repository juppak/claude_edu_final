import { isAuthError } from '@supabase/supabase-js'

const MESSAGES: Record<string, string> = {
  invalid_credentials: '이메일이나 비밀번호가 맞지 않아요.',
  user_already_exists: '이미 가입한 이메일이에요. 로그인해 주세요.',
  email_address_invalid: '이메일 주소를 다시 확인해 주세요.',
  weak_password: '비밀번호가 너무 짧거나 쉬워요. 더 길게 만들어 주세요.',
}

export const authErrorMessage = (error: unknown) =>
  (isAuthError(error) && error.code && MESSAGES[error.code]) ||
  '지금은 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.'

# 한 사용자가 모두의 AI 무료 한도를 다 쓸 수 있다

**Symptom**: 로그인한 사용자가 Data API를 직접 호출해 자기 돌아보기를 미완성으로 되돌리면, 그림을 횟수 제한 없이 다시 만들 수 있다.

**Observed evidence**: 코드 검토에서 발견했다. `supabase/migrations/20261217044713_create_diaries_and_week_reviews.sql`은 사용자에게 자기 `week_reviews` 행의 `tone`, `scene`, `has_picture` 수정을 허용하고, `lib/week-review/make.ts`는 `has_picture`가 false이면 저장된 `scene`으로 다시 그린다. 다른 사용자의 행은 바꿀 수 없음을 확인했다.

**Suspected cause**: 서버가 사용자 권한으로 결과를 저장하므로, 서버가 할 수 있는 수정을 사용자도 할 수 있다.

**What was tried**: 고치지 않았다. 본인과 지인만 쓰는 동안은 앱 화면으로 일어나지 않는다. 막으려면 서버 전용 Supabase 키가 필요하고, 이 키를 쓸지는 사용자가 정해야 한다.

**Proposed next step**: 지인이 아닌 사람에게 공개하기 전에 서버 전용 키로 결과를 저장할지, 사용자별 하루 횟수를 제한할지 정한다.

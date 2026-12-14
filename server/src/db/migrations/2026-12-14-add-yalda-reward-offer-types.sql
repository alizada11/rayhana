ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_kind_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_kind_check"
  CHECK ("reward_kind" IN (
    'both5', 'both10', 'pot15', 'mandolineGift',
    'pot5', 'mandoline5', 'pot10', 'mandoline10',
    'single15', 'combo15', 'pot5Extra'
  ));

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_discount_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_discount_check"
  CHECK ("percent_off" IN (0, 5, 10, 15));

ALTER TABLE "yalda_wheel_email_results"
  DROP CONSTRAINT IF EXISTS "yalda_wheel_email_results_result_check";
ALTER TABLE "yalda_wheel_email_results"
  ADD CONSTRAINT "yalda_wheel_email_results_result_check"
  CHECK ("result" IN (
    'both5', 'both10', 'pot15', 'mandolineGift',
    'pot5', 'mandoline5', 'pot10', 'mandoline10',
    'single15', 'combo15', 'pot5Extra'
  ));

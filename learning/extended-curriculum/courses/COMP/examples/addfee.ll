; Teacher-written LLVM IR, not generated or verified by local LLVM.
; Domain 0 <= n <= 1000 agrees with addfee.c; arbitrary i32 overflow is outside lab contract.
define i32 @addfee(i32 %n) {
entry:
  %twice = mul i32 %n, 2
  %result = add i32 %twice, 1
  ret i32 %result
}

/* Owned inspection fixture; small nonnegative inputs only in this lab. */
#include <stdio.h>
int score(int n) {
    if (n < 0) return 0;
    int total = 1;
    for (int i = 0; i < n; ++i) total += 2;
    return total;
}
int main(void) { printf("%d\n", score(4)); return 0; }

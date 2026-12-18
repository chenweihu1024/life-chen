---
title: JAVA 有趣的 Integer 装箱缓存
date: 2026-12-18
---

没事在用Java刷算法的时候刷到很久远的算法，判断链表是否是回文链表，比较直观的方法很简单就是ArrayList + 双指针就可以。

```java
public boolean isPail (ListNode head) {
    ArrayList<Integer> a = new ArrayList<Integer>();
    while(head != null) {
        a.add(head.val);
        head = head.next;
    }
    int left = 0;
    int right = a.size()-1;
    while(left <= right) {
        if(a.get(left) != a.get(right)) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}
```


上面的代码，你自己写一些 1->3->14->23， 1-> 3 -> 4->122->4->3->1等等这些链表肯定都没问题，是不是觉得万事大吉了，没多想直接提交，但是一提交就炸了，过了部分case，但是没有AC。

真相是： Java 的 Integer的规范保证了 -128 到 127 范围内的常量装箱共享对象，即说 a= 100 b=100, 直接a==b没问题，但是a = 128, b=128就出问题了, 这个时候比较的就是引用的地址了，所以最稳的是，一旦你使用了包装类，比较的时候都可以换成a.intValue() 取出其中的int数据即可，或者直接使用Object.equal().

```java
    while(left <= right) {
        if(a.get(left).intValue() != a.get(right).intValue()) {
            return false;
        }
        left++;
        right--;
    }
```
为什么要缓存小整数呢？因为小整数在程序中非常常见。如果每次装箱都创建一个新对象，就会产生大量重复对象。

为什么选择的是-128 到 127？ 因为这个范围对应一个有符号 8 位整数，覆盖了很多常见的小数值，缓存成本也很低。Java 规范对符合条件的常量装箱保证了这段范围内的对象共享，部分 JVM 可以缓存更多整数。

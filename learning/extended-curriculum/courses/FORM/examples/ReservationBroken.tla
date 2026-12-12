--------------------- MODULE ReservationBroken ---------------------
EXTENDS Naturals, FiniteSets
CONSTANT Users
VARIABLE owners
Init == owners = {}
Acquire(u) == /\ u \notin owners
              /\ owners' = owners \cup {u}
Release(u) == /\ u \in owners
              /\ owners' = owners \ {u}
Next == \E u \in Users : Acquire(u) \/ Release(u)
TypeOK == owners \subseteq Users
SingleOwner == Cardinality(owners) <= 1
====================================================================

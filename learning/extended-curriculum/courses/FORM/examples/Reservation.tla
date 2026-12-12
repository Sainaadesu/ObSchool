------------------------ MODULE Reservation ------------------------
EXTENDS Naturals, FiniteSets
CONSTANT Users
VARIABLE owners
Init == owners = {}
Acquire(u) == /\ owners = {}
              /\ owners' = {u}
Release(u) == /\ u \in owners
              /\ owners' = owners \ {u}
Next == \E u \in Users : Acquire(u) \/ Release(u)
TypeOK == owners \subseteq Users
SingleOwner == Cardinality(owners) <= 1
====================================================================

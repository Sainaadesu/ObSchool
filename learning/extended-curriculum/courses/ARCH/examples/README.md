# ARCH · Scoped cache-ийн synthetic prototype

[Курс](../README.md). Энэ нь production HTTP cache биш. `scoped_cache.py` нь noteID-ийн owner-ийг **одоогийн authoritative fixture**-ээс request бүрд шалгаад дараа(user,noteID) cache key хэрэглэнэ. Cross-user ба deleted/revoked source cached value-д хүрэхгүй.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_scoped_cache.py
```

Working directory:энэ хавтас. Actual tests:owner success,cache hit,cross-user deny,source missing deny,TTL expiry reload,input unchanged,negative/NaN workload validation. Source note text TTL дотор өөрчлөгдвөл cached хуучин утга байж болно;энэ нь зориудын stale contract. Permission эрхийг хуучин cache-ээс гаргахгүй.

`capacity(20,.1)=2` нь average stable-boundary relation-ийн арифметик;HTTPload test биш. [Actual smoke](../../../research-notes/finish-cs-demos-stdout.txt)-д crossUserDenied:true. Parent environment-оос secret/database/APIcredential авч ашиглаагүй.

Architecture prototype-д correctness gate-ийн evidence өгсөн;real server latency,DBcapacity,replica,backup/restore,keyboard/WCAGconformance,production authorization audit батлаагүй. Эдгээрийн concrete acceptance хичээл/чекпойнтод үлдэнэ. Cost-ийн тоонууд provider-ийн current price биш assumption variables.

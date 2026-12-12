# PAR — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

Нээж шалгасан: **2026-11-11**. CPU/GPU benchmark эсвэл package суулгалт хийгээгүй.

| Эх, яг хэсэг | Холбох нэгж | Шалгасан хүрээ ба хязгаар |
| --- | --- | --- |
| [CMU 15-418/618](https://www.cs.cmu.edu/afs/cs/academic/class/15418-s24/www/), Course Description; [Schedule](https://www.cs.cmu.edu/afs/cs/academic/class/15418-s24/www/schedule.html), Why parallelism, Parallel programming models, GPU/CUDA, Work distribution, Locality/contention, Performance measurement | PAR-01–07 | Албан ёсны course/schedule нээгдсэн. Video-ийн заримд university login хэрэгтэй гэж хуудсанд байгаа; бүгдийг үзсэн гэж тэмдэглээгүй. |
| [MIT 6.172](https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/), Course Description | PAR-05–08 | Performance analysis, cache/parallelism, project-based хамрах хүрээг тулгав. C-д суурилсан их сургуулийн бүх lab-ийг 32–48 цагт багтаахгүй. |
| [Python concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html), Executor Objects, ProcessPoolExecutor, map/shutdown тайлбар | PAR-03 ба lab сонголт | Вебээр нээгдсэн. `/3/` нь энэ удаа Python3.15.2 баримт харуулсан; суусан Python-ийн хувилбартай таарсан баримтыг заах үед сонгоно. Бүх шинэ API-г хуучин хувилбартай гэж үзэхгүй. |

Сургалтын өөрчилсөн жишээ нь номын бичлэгийн үг тоолох, uneven chunks, serial baseline ба эндээс гаргасан partition/merge туршилт. Эхийн бүх homework/code-г хуулж өгөхгүй. Тестийн ногоон, өндөр coverage, нэг хурдан run-ийг parallel correctness/scalability-ийн бүрэн баталгаа гэж тайлбарлахгүй.

Нээхээр оролдсон NVIDIA `https://docs.nvidia.com/cuda/cuda-c-programming-guide/` энэ удаа 404 буцсан тул ашигласан эхэд оруулаагүй. GPU implementation сонгох үед одоогийн vendor guide ба төхөөрөмж/driver-ийн бодит шаардлагыг шинээр шалгана.

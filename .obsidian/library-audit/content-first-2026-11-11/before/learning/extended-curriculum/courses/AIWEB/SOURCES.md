# AIWEB — төлөвлөлтийн эхүүд

[Төлөвлөгөө](PLAN.md) · Бүх доорх HTML-ийг **2026-11-11**-нд нээсэн. Хичээл бэлтгэх үед яг requirement, технологийн хувилбар, API/командыг дахин тулгана. Эх байгаа нь манай апп certification авсан гэсэн үг биш.

| Анхдагч эх, яг хэсэг | Нэгж ба хэрэглээ | Шалгасан хүрээ, хязгаар |
| --- | --- | --- |
| [W3C — Designer Modules](https://www.w3.org/WAI/curricula/designer-modules/), Visual/Information/Navigation/Interaction Design | 02,10,11: дизайн ба хүртээмжийг хамт төлөвлөх | Сургалтын хүрээ нээгдсэн; өөрийн прототипийг бодитоор туршаагүй. |
| [W3C — Involving Users](https://www.w3.org/WAI/planning/involving-users/), How to involve users; Getting a range; Combine User Involvement with Standards | 02,10: эрт ба давтан хүний туршилт | Хүний туршилт стандартыг дангаараа орлохгүй. |
| [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/), Abstract; Success Criteria ба Conformance хэсгийн бүтэц | 03,10: testable accessibility шаардлага, AA түвшний хамрах хүрээ | Recommendation HTML нээгдсэн; тодорхой criterion бүрийг хичээл дээр дахин нээнэ. Бүх хэрэгцээг бүрэн хамрах амлалт биш. |
| [W3C — Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/), Introduction; Tools; People | 10,12: automated ба хүний үнэлгээ | Tool дангаараа стандарт хангаж буйг тогтоохгүй гэсэн хязгаарыг хэрэглэнэ. |
| [OWASP — ASVS](https://asvs.owasp.org/), Overview; ASVS 5.0.0 release | 04,08,09,12: requirement → implementation → verification mapping | 5.0.0, 2025-05-30 гэж эх дээр тэмдэглэсэн. Бүх requirement-ийг энэ удаа audit хийгээгүй; хичээлд тохирох level ба versioned requirement ID-г сонгон нээнэ. |
| [OWASP — Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), Least Privileges; Deny by Default; Validate Permissions on Every Request; Test Cases | 08,12: эрхийн matrix, A/B negative tests | HTML нээгдсэн; зөвхөн UI нуусан нь permission биш. |
| [OWASP — Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html), threat modeling process, modeling/response/assessment хүрээ | 04,09: data-flow, trust boundary, abuse case | HTML нээгдсэн; checklist бүх эрсдэлийг олно гэж үзэхгүй. |
| [NIST — SP 800-218 SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final), Abstract; Publication; Document History | 05,09,14,15: secure practices-ийг lifecycle-д оруулах | 2022 final-ийн танилцуулга нээгдсэн. Нарийн practice ID-тай mapping-ийг материал бичихдээ publication-аас шалгана. |
| [Google SRE Workbook — Implementing SLOs](https://sre.google/workbook/implementing-slos/), Why SREs Need SLOs; Getting Started | 13,15: хэмжих reliability зорилт, trade-off | Бүлгийн HTML нээгдсэн; нэг provider-ийн SLA эсвэл манай ирээдүйн uptime-ийн нотолгоо биш. |
| [NIST — AI RMF](https://www.nist.gov/itl/ai-risk-management-framework), framework ба related resources-ийн танилцуулга | 05,16, optional LLM feature: AI-ийн эрсдэл, үнэлгээний хүрээ сонгох | Индекс нээгдсэн; provider-specific tool permissions, API, model чанарыг энэ эхээр батлаагүй. |

Ном/хувийн тэмдэглэлийн апп нь шинээр зохиосон сургалтын төсөл. Энэ төлөвлөлтийн шатанд код, security test, a11y test, deploy/restore хийгээгүй. Тус бүрийг material бэлтгэх ба суралцах үед бодит командаар тусад нь нотолно. Төлөвлөгөө нь одоогийн Obsidian vault-ийг public апп болгон хувиргах зөвшөөрөл биш.

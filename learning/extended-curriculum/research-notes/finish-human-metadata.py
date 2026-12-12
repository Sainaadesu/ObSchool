"""Record the completed independent review scope without promoting factual claims."""
from hashlib import sha256
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
CODES = "NEURO SOCPSY BEHAV MIND LING RES NEG ECON MEDIA PRIV PHYS SLEEP".split()
FULL_READS = {"ECON-03", "NEG-05", "PHYS-02", "SLEEP-05"}
before = ()


def preserve(file):
    relative = file.relative_to(ROOT / "courses")
    target = ROOT / "research-notes" / "finish-human-before" / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        target.write_bytes(file.read_bytes())
    return {"path": str(file.relative_to(ROOT)), "sha256Before": sha256(target.read_bytes()).hexdigest()}


for code in CODES:
    folder = ROOT / "courses" / code
    manifest_path = folder / "lesson-manifest.json"
    before += (preserve(manifest_path),)
    current = json.loads(manifest_path.read_text(encoding="utf-8"))
    reviewed = [
        {
            **entry,
            "independentReview": "structural_metadata_review_completed",
            "independentReviewDate": "2026-11-13",
            "independentReviewScope": (
                "PLAN/title/H1/frontmatter/source metadata/local links; focused full lesson read, not full primary-research replication"
                if entry["id"] in FULL_READS else
                "PLAN/title/H1/frontmatter/source metadata/local links; not an independent full-text factual audit"
            ),
            "independentReviewEvidence": "../../research-notes/finish-human-review.md",
        }
        for entry in current["lessons"]
    ]
    result = {**current, "lessons": reviewed}
    manifest_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    status = folder / "BUILD_STATUS.md"
    before += (preserve(status),)
    text = status.read_text(encoding="utf-8")
    text = text.replace(
        "Тусдаа эцсийн review-г нэгдсэн тайлангаас тулгана; одоогоор parent review хүлээж байна.",
        "2026-11-13-нд тусдаа structural/metadata review хийсэн; яг хүрээг доорх тайлбар ба нэгдсэн тайлангаас тулгана. Бүх өгүүлбэрийн factual audit дууссан гэж дэвшүүлээгүй."
    )
    focused = [unit for unit in sorted(FULL_READS) if unit.startswith(code + "-")]
    local_scope = (
        f"Энэ курсээс {', '.join(focused)}-ыг бүтнээр уншиж төвлөрсөн тулгалт хийсэн."
        if focused else
        "Энэ курсийн бүх найман хичээлд тусдаа full-text factual review хийсэн гэж тооцоогүй."
    )
    added = (
        "\n## 2026-11-13 — тусдаа хяналтын яг хүрээ\n\n"
        "Human/life-ийн 12 курсийн96 нэгжийн PLAN нэр/ID, H1/frontmatter, manifest-ийн эхийн URL/хэсэг/огноо, локал файл/холбоосыг тулгасан. "
        + local_scope + " Зохиогчийн өмнөх хоёр дахь педагогикийн уншлагыг тусдаа review-тэй хольж тооцоогүй. "
        "SLEEP-05-ын PLOS сонгосон Results/Methods л11-13-нд дахин нээгдсэн; бусад эхийн11-12 огноог шинэ web шалгалт гэж өөрчлөөгүй.\n\n"
        "[Тусдаа review тайлан](../../research-notes/finish-human-review.md) ба "
        "[112 human+AIWEB нэгжийн локал шалгалт](../../research-notes/finish-human-verification.json)-д яг хамрах хүрээ бий. "
        "112 гэдэг нь human96+AIWEB16-ийн structural/metadata шалгалтын нийлбэр;96 human нэгжийн бүх баримтыг шинээр нотолсон тоо биш. "
        "Native Obsidian/runtime, clinical/device/human experiment, суралцагчийн эзэмшил энэ review-ийн баталгаа биш.\n"
    )
    if "## 2026-11-13 — тусдаа хяналтын яг хүрээ" not in text:
        text += added
    status.write_text(text, encoding="utf-8")

out = ROOT / "research-notes" / "finish-human-metadata-preservation.json"
out.write_text(json.dumps({"date": "2026-11-13", "scope": "24 human manifest/status files", "before": before}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Updated 12 human manifests and 12 BUILD_STATUS files with limited review scope.")

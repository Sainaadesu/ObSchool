# 05 — Давхар event, durable effect ба IaC state review

**Нэмэлт тайлбар · 2026-11-12.** Provider-ийн нэрээс нэг workload-ийн амьдралын мөчлөгт шилжинэ. Python/SQLite local ажил нь бодит file-backed transaction; Terraform-ийн state-review case нь ил шошготой fixture. Cloud account үүсгэхгүй, хэрэгсэл суулгахгүй.

## Зорилго

Номын захиалгын `credit-42` event агуулахын ledger-д250 credit нэмнэ. Worker commit хийсэн ч acknowledgement хүрэхээс өмнө timeout болов. Queue дахин илгээхэд дахиад250 нэмэх ёстой юу? Delivery давтагдаж болно; **business effect** давтагдахгүй байхаар нэг transaction-д key ба effect-ийг хадгална.

Төгсөх бүтээл: duplicate/before-commit/after-commit/conflicting-payload нотолгоо, process дахин эхэлсэн ч хадгалагдсан effect, IaC plan/state/drift/replacement/restore review, local ба live gate-ийн ялгаа. Эдгээр нь cloud production ажиллуулаад дууссан гэсэн утгагүй.

## 1. Delivery ID ба business key

Queue-ийн message ID нь business operation-ийн тогтвортой key-ээс өөр байж болно. Retry бүрт шинэ random key гаргавал duplicate-ийг танихгүй. Манай business key=`credit-42`; amount250 нь энэ key-д заасан payload. Ижил key250 дахин ирвэл `duplicate`, ижил key251 бол `conflict` бөгөөд effect өөрчлөгдөхгүй.

SQLite хүснэгтийн `PRIMARY KEY` давхар key-г хориглоно. `BEGIN IMMEDIATE`-ийн дараа key шалгах, processed record, ledger write гурвыг **нэг transaction-д** хийнэ. Commit-оос өмнө fault бол rollback; commit-оос хойш acknowledgement fault бол effect хадгалагдсан тул retry duplicate. Python-ийн санах ой дахь `Set`-д хадгалснаар restart-ийн дараах энэ contract хангагдахгүй.

## 2. Багшийн file-backed worker

Доорх бүтэн кодыг шинэ `practice/cloud07-<өөрийн-тэмдэг>/event_lab.py` файлд хадгал. Python3.12+ болон стандарт `sqlite3` хэрэгтэй; суулгаагүй бол энэ ажил `runtime_pending`. `python` олдохгүй Windows орчинд өөрийн суулгасан interpreter-ийн absolute path хэрэглэ. Энэ workspace-д `C:/Python314/python.exe` байгаа нь бусдын машинд мөн байна гэсэн үг биш.

`python event_lab.py ./new-run-01` гэж ажиллуул. Сүүлчийн folder **байхгүй** байх ёстой; existing DB-г дарж/reset хийхгүй. Тусдаа child process бүр worker-ийг шинээр эхлүүлж ижил DB файлд хандана.

```python
from pathlib import Path
from contextlib import closing
import sqlite3
import subprocess
import sys

def handle(db_path, key, amount, fault):
    if not isinstance(key, str) or not key or len(key) > 80 or type(amount) is not int or not 0 < amount <= 10000:
        raise ValueError('invalid input')
    if fault not in ('none', 'before', 'after'):
        raise ValueError('invalid fault')
    con = sqlite3.connect(db_path, isolation_level=None, timeout=3)
    try:
        con.execute('PRAGMA foreign_keys=ON')
        con.execute('BEGIN IMMEDIATE')
        row = con.execute('SELECT amount FROM processed WHERE event_key=?', (key,)).fetchone()
        if row:
            if row[0] != amount:
                raise ValueError('conflicting payload')
            con.execute('COMMIT')
            return 'duplicate'
        con.execute('INSERT INTO processed(event_key,amount) VALUES(?,?)', (key, amount))
        con.execute('INSERT INTO ledger(event_key,amount) VALUES(?,?)', (key, amount))
        if fault == 'before':
            raise RuntimeError('before commit fault')
        con.execute('COMMIT')
        if fault == 'after':
            raise TimeoutError('ack lost after commit')
        return 'applied'
    except Exception:
        if con.in_transaction:
            con.execute('ROLLBACK')
        raise
    finally:
        con.close()

def worker():
    try:
        print(handle(Path(sys.argv[2]), sys.argv[3], int(sys.argv[4]), sys.argv[5]))
    except TimeoutError as error:
        print(str(error)); return 3
    except RuntimeError as error:
        print(str(error)); return 2
    except ValueError as error:
        print(str(error)); return 4
    return 0

def experiment(folder):
    folder.mkdir(parents=False, exist_ok=False)
    db_path = folder / 'ledger.sqlite3'
    con = sqlite3.connect(db_path)
    try:
        con.execute('PRAGMA foreign_keys=ON')
        con.executescript('''
        CREATE TABLE processed(event_key TEXT PRIMARY KEY, amount INTEGER NOT NULL CHECK(amount>0));
        CREATE TABLE ledger(event_key TEXT PRIMARY KEY REFERENCES processed(event_key), amount INTEGER NOT NULL CHECK(amount>0));
        ''')
        con.commit()
    finally:
        con.close()

    for bad_key, bad_amount in ((123, 1), ('bool-input', True), ('float-input', 1.5)):
        try:
            handle(db_path, bad_key, bad_amount, 'none')
        except ValueError:
            pass
        else:
            raise AssertionError('invalid input must fail before effect')

    def invoke(key, amount, fault, expected_code, expected_text):
        result = subprocess.run(
            [sys.executable, str(Path(__file__).resolve()), 'worker', str(db_path), key, str(amount), fault],
            capture_output=True, text=True, timeout=10, check=False)
        assert result.returncode == expected_code, (result.returncode, result.stdout, result.stderr)
        assert result.stdout.strip() == expected_text, result.stdout

    invoke('credit-42', 250, 'before', 2, 'before commit fault')
    with closing(sqlite3.connect(db_path)) as check:
        assert check.execute('SELECT count(*) FROM ledger').fetchone()[0] == 0
        assert check.execute('SELECT count(*) FROM processed').fetchone()[0] == 0
    invoke('credit-42', 250, 'after', 3, 'ack lost after commit')
    invoke('credit-42', 250, 'none', 0, 'duplicate')
    invoke('credit-42', 251, 'none', 4, 'conflicting payload')
    invoke('credit-99', 75, 'none', 0, 'applied')
    with closing(sqlite3.connect(db_path)) as check:
        assert check.execute('SELECT event_key,amount FROM ledger ORDER BY event_key').fetchall() == [('credit-42', 250), ('credit-99', 75)]
        assert check.execute('SELECT sum(amount) FROM ledger').fetchone()[0] == 325
        assert check.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        check.execute('PRAGMA foreign_keys=ON')
        try:
            check.execute('INSERT INTO ledger(event_key,amount) VALUES(?,?)', ('orphan', 1))
        except sqlite3.IntegrityError:
            check.rollback()
        else:
            raise AssertionError('orphan insert must fail')
        assert check.execute('SELECT sum(amount) FROM ledger').fetchone()[0] == 325
    backup_path = folder / 'backup.sqlite3'
    assert not backup_path.exists()
    with closing(sqlite3.connect(db_path)) as source, closing(sqlite3.connect(backup_path)) as target:
        source.backup(target)
    with closing(sqlite3.connect(backup_path)) as fresh:
        assert fresh.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        assert fresh.execute('SELECT event_key,amount FROM ledger ORDER BY event_key').fetchall() == [('credit-42', 250), ('credit-99', 75)]
    print('PASS: separate-process retry, rollback, durable commit, conflict, FK and fresh backup content')
    print('Lab data retained at:', folder)

if __name__ == '__main__':
    if len(sys.argv) == 6 and sys.argv[1] == 'worker':
        raise SystemExit(worker())
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python event_lab.py NEW-EMPTY-FOLDER')
    experiment(Path(sys.argv[1]).resolve())
```

`PRAGMA foreign_keys` нь connection бүрийн тохиргоо тул worker шинэ connection бүрд асаасан. Зөвхөн schema үүсгэх connection-д асаасан нь дараагийн worker-д автоматаар үйлчлэхгүй. Доорх чиглүүлсэн ажилд orphan negative case-ээр энэ boundary-г шалгана.

## 3. Гаралтын учрыг тайлбарлах

| Fault | DB effect | Delivery талын харагдах байдал | Retry |
| --- | --- | --- | --- |
| before commit | processed/ledger хоёулаа0 | error | дараагийн оролдлого apply хийж болно |
| after commit | credit-42=250 хадгалсан | acknowledgement timeout | ижил key/payload duplicate |
| conflicting payload | өмнөх250 хэвээр | conflict | automatic overwrite хийхгүй; investigate |

`TimeoutError`-ийг зориуд Python-оор үүсгэсэн; бодит process kill/power failure/network loss туршаагүй. Гэхдээ retry нь тусдаа process тул in-memory cache дээр тулгуурлаагүйг шалгасан. File-backed SQLite commit нь энэ local effect-ийн boundary; cloud queue-ийн delivery guarantee эсвэл бүх distributed system-д exactly-once effect батлаагүй.

External email/payment нь SQLite transaction-д орохгүй. Commit-оос өмнө email явуулаад rollback бол duplicate email, commit-оос хойш явуулахаас өмнө crash бол email алга болох боломжтой. Transactional outbox гэдэг нь ledger-тэй **хамт** “явуулах ёстой” record commit хийж, тусдаа sender-ээр дахин оролддог арга. Sender-ийн external API бас тогтвортой idempotency key/lookup эсвэл reconciliation contract-тай байх шаардлагатай; outbox дангаараа external effect-ийг яг нэг болгохгүй.

## 4. Чиглүүлсэн ажил — нэг boundary-г нөхөх

`handle` шинэ connection үүсгэсний дараа transaction эхлэхээс **өмнө** `PRAGMA foreign_keys=ON` байгааг тулга. Багшийн test connection orphan insert-ийг хориглосны дараа rollback хийж sum325 хэвээр байгааг шалгасан. Өөрийн шинэ run folder-д `foreign_keys` OFF болгосон тусдаа connection ямар ялгаатай contract үүсгэхийг эхлээд таамагла; эх DB-г бохирдуулахгүйгээр шинэ sandbox DB-д л эсрэг кейс турш.

Backup авахдаа хоёр process бичиж байхад SQLite файлыг сохроор copy хийхгүй. Код `Connection.backup()`-аар байхгүй шинэ target файлд consistent copy аваад fresh connection-д `integrity_check`, exact rows-ийг шалгасан. Source/target нь өөр connection; backup target-ийг шинэ restore source болгож уншсан. Энэ нь тусдаа failure-domain backup биш; host loss-д өөр газар хадгалах/key/permission шаардлага хэвээр. Өөрийн guided нэмэлтэд backup-ийн дараа шинэ credit нэмээд backup дахь sum ба live sum яагаад өөр байхыг шалга; backup point-г latest state-тэй андуурахгүй.

## 5. IaC-д гурван өөр төлөв бий

Манай worker-ийн infra review-д дараах гурвыг тусад нь зур:

- **Configuration:** хүссэн bucket/worker/role/retention.
- **State:** IaC resource address-ийг бодит resource ID-тай холбосон сүүлийн мэдлэг.
- **Observed remote:** provider API одоо юу хэлж байна вэ?

State файл нь өөрөө cloud resource биш, мөн бүх account inventory биш. Console-оор өөрчилсөн remote state drift үүсгэж болно; state алга бол resource автоматаар алга болохгүй. Config-ийг буцаасан ч replacement-д устсан DB өгөгдөл сэргэхгүй.

**Зохиомол review fixture** — бодит Terraform output биш:

```json
{
  "identity": {"account":"training-only", "workspace":"cloud07-isolated", "region":"example-region"},
  "config": {"workerVersion":"v2", "retentionDays":30},
  "state": {"address":"example_store.events", "id":"store-17", "retentionDays":30},
  "observed": {"id":"store-17", "retentionDays":1},
  "proposedActions": ["delete", "create"],
  "reason": "immutable property change requires replacement"
}
```

Ажилласан шийдвэр: account/workspace тусгаар гэж таамагласан ч retention1 өдөр болж drift гарсан. `delete/create` нь data-bearing resource-д backup/retention/owner review хийлгүй apply хийх шалтгаан биш. Remote1-ийг хүссэн30 болгон засах уу, config-ийг1 болгон зөвшөөрөх үү гэдэг business decision-ийг plan дангаараа шийдэхгүй. Saved plan үүссэнээс хойш context/state өөрчлөгдвөл дахин plan/review хэрэгтэй.

## 6. Terraform суусан үед л хийх local lifecycle

Terraform байхгүй бол энэ хэсэг `runtime_pending`; install хийхгүй. Байгаа бол өөрийн **шинэ хоосон** `practice/cloud07-.../iac-local` хавтас дотор зөвхөн дараах `main.tf` үүсгэ. `terraform_data` нь built-in бөгөөд cloud resource, external provider, provisioner үүсгэхгүй. Энэ local metadata нь DB backup биш.

```hcl
terraform {
  required_version = ">= 1.4, < 2.0"
}

resource "terraform_data" "worker_contract" {
  input = {
    retention_days = 30
    worker_version = "v1"
  }

  triggers_replace = "schema-1"
}
```

```powershell
terraform version
terraform init -backend=false
terraform fmt -check
terraform validate
terraform plan -out=reviewed.tfplan
terraform show reviewed.tfplan
terraform show -json reviewed.tfplan > reviewed-plan.json
```

Команд бүрийн exit code-г шалга. `validate` нь syntax/internal consistency, provider schema-д тулгуурлана; account permission, quota, cost, runtime behavior-ийг батлахгүй. Энэ config-д зөвхөн `terraform_data.worker_contract` create харагдах ёстой. External `aws_*`, `azurerm_*`, `google_*`, provisioner эсвэл backend гарвал зогс; өөр project-ийн file/state холилдсон байна.

Local review зөв бол `terraform apply reviewed.tfplan` хийнэ. `terraform state list`, `terraform show`-гоор local record-ийг тулга. Input `worker_version`-ийгv2 болгоход update, `triggers_replace`-ийгschema-2 болгоход replacement-ийг **plan дээр эхэлж** харьцуул. Plan-ийг уншилгүй `apply`/`-auto-approve` хийхгүй. `reviewed-plan.json` text output; binary plan-ийг shell pipeline-аар өөрчлөхгүй.

State/plan secret агуулж болно. `.terraform/`, `*.tfstate*`, `*.tfplan`, plan JSON-ийг Git-д оруулахгүй; real secret энэ lab-д байхгүй. Remote backend-д encryption/access/locking/versioning, narrow identity, backup restore procedure хэрэгтэй. `sensitive=true` нь дэлгэцийн redaction болохоос state encryption биш.

Local metadata-г backup хийхдээ state list/show/lineage/serial/version-ийг тэмдэглээд ажил зогссон үед protected copy хадгал. Fresh directory-д ижил config/version-оор copy-г уншиж `state list/show` тулга; энэ local-only case-д ч conflicting apply зэрэг явуулахгүй. Real remote state-д хуучин файлыг сохроор push хийхгүй; backend version restore, lock, lineage/serial, owner review шаардлагатай. Local cleanup-д reviewed `terraform plan -destroy -out=cleanup.tfplan` → `show` → зөвхөн өөрийн terraform_data record гэдгийг тулгаад `apply cleanup.tfplan`; `state list` хоосон болохыг батал. State-г гараар арилгасан нь managed object устсан баталгаа биш.

## 7. Дадлага ба өөрийгөө шалгах — өөр effect ба drift

Шинэ case: номын **reservation** idempotency key нь `(tenant_id, user_id, request_id)`; `book_id` нь тэр key-ийн payload. Нэг номын capacity1. Ижил key/book replay duplicate; ижил key-д өөр book ирвэл conflict; өөр key-тэй хүмүүс нэг номыг зэрэг авахад capacity-гаас хэтрэхгүй байх ёстой. Ledger credit-ийн кодыг нэр сольж хуулалгүй capacity check + reservation insert-ийг нэг transaction-д загварчил. Before/after commit, duplicate, conflicting book, full capacity кейсийн exact stored rows шалга. Оролтын SQL-ийг string interpolation хийхгүй.

IaC шинэ case-д state `store-17`, remote `store-18`, config retention30 байна; plan JSON нь secret raw value агуулсан гэж өгье. ID mismatch-ийн шалтгааныг мэдэхгүй үед import/state rm/recreate гурав руу шууд үсрэхгүйгээр ямар read-only evidence цуглуулах вэ? State backup сэргээх нь remote өгөгдлийг сэргээх үү? Secret artifact-ийг нийтэлсэн бол ямар containment/rotation action хэрэгтэй вэ?

**Hint:** idempotency key нь operation-ийн тогтвортой identity; capacity нь нийт shared constraint. Retry хоёуланг нэг transaction-д шалгах хэрэгтэй. State mapping ба өгөгдлийн backup нь өөр объект.

## 8. Шалгуур, суулт, live gate

Суулт1: event timeline/DB transaction. Суулт2: separate-process replay + fresh backup restore. Суулт3: local IaC байвал validate/plan/state/cleanup, байхгүй бол fixture review. Суулт4: reservation + mismatch dossier. Шаардлагаа гүйцээх хүртэл суултаа сунгана.

Тэнцэхэд duplicate effect нэг, before fault0, after fault нэг, conflict unchanged, fresh backup exact content, шинэ capacity case, reviewed destructive action/state boundary бүгд хэрэгтэй. Provider runtime хэрэгтэй бол тусдаа зөвшөөрсөн sandbox/account/budget-тай дараагийн gate: narrow IAM, MFA/workload identity, quota, region/tag, timeout/retry/DLQ, log redaction, alert, cleanup inventory/billing recheck. Энэ хичээл тэр live gate-г давсан гэж тооцохгүй.

## Дүгнэлт

Event delivery ба durable business effect хоёр өөр contract. IaC config/state/remote гурав ч өөр объект. Retry, replacement, recovery-г яг аль boundary дээр шалгаснаа тайлагнаж сурвал “практик” нь service нэрлэхээс ажиллагааны нотолгоонд хүрнэ.

## Эх ба шалгасан хүрээ

2026-11-12-нд [AWS Lambda async error/retry](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html), [Python3.14 sqlite3 transaction/backup](https://docs.python.org/3.14/library/sqlite3.html), [SQLite transactions](https://www.sqlite.org/lang_transaction.html), [Terraform state](https://developer.hashicorp.com/terraform/language/state), [plan](https://developer.hashicorp.com/terraform/cli/commands/plan), [validate](https://developer.hashicorp.com/terraform/cli/commands/validate), [terraform_data](https://developer.hashicorp.com/terraform/language/resources/terraform-data), [sensitive data](https://developer.hashicorp.com/terraform/language/manage-sensitive-data)-г нээв. Context7 official docs-оор saved plan/terraform_data semantics-ийг давхар тулгав.

Код, keys, fault, IaC fixture нь өөрийн зохиосон. Python replay/static QA-г implementation тайлангаас тулга. Terraform энэ машинд олдоогүй; CLI init/validate/plan/apply/state/cleanup, remote backend, cloud queue/IAM/DLQ бодитоор ажиллуулаагүй. SQLite local transaction нь тэр ажлуудын баталгаа биш.

➡️ Дараагийн модуль: [Аюулгүй байдал ба гүйцэтгэл](../08-security-performance-review/README.md)

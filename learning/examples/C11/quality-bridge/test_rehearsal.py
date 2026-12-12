"""Restore harness boundaries; no Docker/DB runtime is simulated as verified."""
from pathlib import Path

import pytest

import rehearsal


CID = 'a' * 64
CI_ENV = {'GITHUB_ACTIONS': 'true', 'COURSE_QA_ADMIN': 'course_bootstrap',
          'COURSE_QA_DB_CONTAINER': CID}


@pytest.mark.parametrize('changes', [
    {'COURSE_QA_DB_CONTAINER': ''},
    {'COURSE_QA_DB_CONTAINER': '../other'},
    {'GITHUB_ACTIONS': 'false'},
    {'COURSE_QA_ADMIN': 'qa_admin'},
])
def test_ci_archive_refuses_missing_untrusted_context_before_commands(monkeypatch, tmp_path, changes):
    calls = []
    monkeypatch.setattr(rehearsal, 'run', lambda *args: calls.append(args))
    with pytest.raises(ValueError):
        rehearsal.archive_backend({**CI_ENV, **changes}, tmp_path / 'auth.dump', platform='posix')
    assert calls == []


def test_ci_archive_uses_own_service_tools_and_no_host_password_arguments(monkeypatch, tmp_path):
    commands = []
    def run(command, env):
        commands.append(command)
        if 'inspect' in command:
            return f'{CID} postgres:18 true\n'
        return f'{command[-2]} (PostgreSQL) 18.6\n'
    monkeypatch.setattr(rehearsal, 'run', run)
    secret = 'synthetic-ci-password-value'
    backend = rehearsal.archive_backend({**CI_ENV, 'COURSE_QA_PASSWORD': secret}, tmp_path / 'auth.dump', platform='posix')
    assert backend['kind'] == 'ci-postgres18-service'
    assert backend['dump'][0:3] == ['docker', 'exec', '--user']
    assert CID in backend['dump'] and '-Fc' in backend['dump']
    assert '-p' in backend['dump'] and backend['dump'][backend['dump'].index('-p') + 1] == '5432'
    assert backend['copy'][-1] == str(tmp_path / 'auth.dump')
    assert backend['restore'][-1] == backend['dump'][-1]
    assert '--exit-on-error' in backend['restore']
    assert '--clean' not in backend['restore'] and '-C' not in backend['restore']
    assert not any(secret in item for cmd in [*commands, backend['dump'], backend['restore']] for item in cmd)


@pytest.mark.parametrize('description,version', [
    (f'{CID} postgres:17 true', '18.6'),
    (f'{CID} postgres:18 false', '18.6'),
    (f'{CID} postgres:18 true', '17.7'),
])
def test_wrong_image_stopped_container_or_client_major_fails_closed(monkeypatch, tmp_path, description, version):
    monkeypatch.setattr(rehearsal, 'run', lambda cmd, env: description if 'inspect' in cmd
                        else f'pg_dump (PostgreSQL) {version}')
    with pytest.raises(ValueError):
        rehearsal.archive_backend(CI_ENV, tmp_path / 'auth.dump', platform='posix')


def test_windows_backend_uses_explicit_installed_major18_and_loopback(monkeypatch, tmp_path):
    monkeypatch.setattr(rehearsal, 'run', lambda cmd, env: 'client (PostgreSQL) 18.6')
    backend = rehearsal.archive_backend({'COURSE_QA_ADMIN': 'qa_admin'}, tmp_path / 'auth.dump', platform='nt')
    assert backend['kind'] == 'windows-installed-postgres18'
    assert Path(backend['dump'][0]).name == 'pg_dump.exe'
    assert '55446' in backend['dump'] and backend['copy'] is None
    assert backend['restore'][-1] == str(tmp_path / 'auth.dump')


def test_windows_cluster_refuses_ci_container_override(monkeypatch, tmp_path):
    monkeypatch.setattr(rehearsal, 'run', lambda *args: pytest.fail('must not execute tools'))
    with pytest.raises(ValueError):
        rehearsal.archive_backend(CI_ENV, tmp_path / 'auth.dump', platform='nt')


def test_browser_child_env_has_only_its_two_synthetic_credentials():
    original = {'PATH': 'needed', 'COURSE_QA_ADMIN': 'qa_admin',
                'COURSE_QA_DB_CONTAINER': CID, 'COURSE_AUTH_DB_URL': 'private-route',
                'DB_URL': 'private-route', 'PGPASSWORD': 'admin-secret',
                'NODE_OPTIONS': '--require untrusted', 'COURSE_AUTH_KEY': 'signing-secret'}
    child = rehearsal.browser_environment(original, 'reader-secret-a', 'reader-secret-b')
    assert child == {'PATH': 'needed', 'AUTH_PASSWORD_A': 'reader-secret-a', 'AUTH_PASSWORD_B': 'reader-secret-b'}
    assert original['PGPASSWORD'] == 'admin-secret'


def test_hidden_libpq_routing_cannot_override_own_admin_or_archive(monkeypatch):
    bad = {'PGHOSTADDR': '203.0.113.77', 'PGSERVICE': 'other-server',
           'PGSERVICEFILE': 'other-service.conf', 'PGOPTIONS': '-c role=other',
           'PGHOST': 'other-host', 'PATH': 'needed'}
    for name, value in bad.items():
        monkeypatch.setenv(name, value)
    admin = rehearsal.admin_connection_options('qa_admin', 'synthetic-admin-password')
    assert admin['host'] == admin['hostaddr'] == '127.0.0.1'
    assert admin['port'] == 55446 and admin['dbname'] == 'course_auth_bridge'
    archive = rehearsal.archive_environment(bad, 'synthetic-admin-password')
    assert archive == {'PATH': 'needed', 'PGHOSTADDR': '127.0.0.1', 'PGPASSWORD': 'synthetic-admin-password'}
    assert bad['PGHOSTADDR'] == '203.0.113.77'

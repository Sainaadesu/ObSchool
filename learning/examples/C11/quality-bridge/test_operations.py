"""Tests written before the Compose entrypoint and migration implementation."""
from pathlib import Path

import pytest

import runtime_ops as ops


def test_config_refuses_normal_server_and_missing_secrets(tmp_path):
    with pytest.raises(ValueError):
        ops.connection_options({'COURSE_OPS_PROFILE': 'anything'}, 'course_app', 'db_app')
    with pytest.raises(FileNotFoundError):
        ops.read_secret(tmp_path, 'db_app')
    with pytest.raises(ValueError):
        ops.read_secret(tmp_path, 'unknown')
    (tmp_path / 'db_app.secret').write_text('tiny', encoding='utf-8')
    with pytest.raises(ValueError):
        ops.read_secret(tmp_path, 'db_app')
    (tmp_path / 'db_app.secret').write_text('synthetic-' * 8, encoding='utf-8')
    env = {'COURSE_OPS_PROFILE': 'compose', 'COURSE_SECRET_DIR': str(tmp_path)}
    config = ops.connection_options(env, 'course_app', 'db_app')
    assert config['host'] == 'db' and config['dbname'] == 'course_auth_bridge'
    assert config['user'] == 'course_app' and config['port'] == 5432


def test_retry_is_bounded_and_never_retries_writes():
    import psycopg
    calls, sleeps = [], []
    def connect():
        calls.append(True)
        if len(calls) < 3:
            raise psycopg.OperationalError('fixture')
        return 'connected'
    assert ops.wait_connection(connect, sleep=sleeps.append) == 'connected'
    assert sleeps == [1, 2]
    calls.clear()
    with pytest.raises(psycopg.OperationalError):
        ops.wait_connection(lambda: (_ for _ in ()).throw(psycopg.OperationalError('fixture')), sleep=sleeps.append)


def test_secret_generation_refuses_overwrite_and_values_are_distinct(tmp_path):
    paths = ops.prepare_secrets(tmp_path / 'secrets')
    assert len(paths) == 5 and len({Path(p).read_text() for p in paths}) == 5
    with pytest.raises(FileExistsError):
        ops.prepare_secrets(tmp_path / 'secrets')


def test_seed_refuses_unexpected_existing_accounts():
    class Cursor:
        def fetchall(self):
            return [('unexpected',)]
    class Connection:
        def execute(self, *args):
            return Cursor()
    with pytest.raises(ValueError, match='Existing accounts'):
        ops.seed_accounts(Connection(), {'reader-a': 'a', 'reader-b': 'b'})


def test_entrypoints_required_config_migration_and_server(monkeypatch, tmp_path):
    from contextlib import nullcontext
    secrets_dir = tmp_path / 'secrets'
    ops.prepare_secrets(secrets_dir)
    env = {'COURSE_OPS_PROFILE': 'compose', 'COURSE_SECRET_DIR': str(secrets_dir)}
    class Connection:
        def execute(self, *_args):
            return self
    monkeypatch.setattr(ops.psycopg, 'connect', lambda **kwargs: nullcontext(Connection()))
    actions = []
    monkeypatch.setattr(ops, 'migrate', lambda *args, **kwargs: actions.append('migration'))
    monkeypatch.setattr(ops, 'seed_accounts', lambda *args, **kwargs: actions.append('seed'))
    ops.run_migration(env)
    assert actions == ['migration', 'seed']
    execution = []
    monkeypatch.setattr(ops.os, 'environ', dict(env))
    monkeypatch.setattr(ops.os, 'execv', lambda executable, args: execution.append((executable, args)))
    ops.run_server(env)
    assert '--no-proxy-headers' in execution[0][1]
    assert ops.os.environ['COURSE_AUTH_CONTAINER'] == '1'
    assert ops.main(['prepare', '--directory', str(tmp_path / 'new-secrets')]) == 0
    assert ops.main(['prepare', '--directory', str(tmp_path / 'new-secrets')]) == 1
    monkeypatch.setattr(ops, 'run_migration', lambda environment: actions.append('cli-migration'))
    monkeypatch.setattr(ops, 'run_server', lambda environment: actions.append('cli-serve'))
    assert ops.main(['migrate']) == 0
    assert ops.main(['serve']) == 0
    assert actions[-2:] == ['cli-migration', 'cli-serve']


def test_packaged_layout_finds_auth_beside_entrypoint(tmp_path):
    import importlib.util
    import shutil
    directory = tmp_path / 'app'
    directory.mkdir()
    shutil.copyfile(ops.HERE / 'runtime_ops.py', directory / 'runtime_ops.py')
    (directory / 'auth_app.py').write_text('# packaged application fixture', encoding='utf-8')
    spec = importlib.util.spec_from_file_location('packaged_runtime_ops', directory / 'runtime_ops.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    assert module.AUTH_SOURCE == directory

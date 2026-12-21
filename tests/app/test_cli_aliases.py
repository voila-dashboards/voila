from voila.app import Voila


def test_ip_alias_is_exposed():
    # The `--ip` option should be a command-line alias for the Voila.ip config,
    # so it shows up in `voila --help` (see #447).
    assert Voila.aliases["ip"] == "Voila.ip"

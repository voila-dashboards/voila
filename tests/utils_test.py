import logging
from typing import Dict, List, Set

from voila.configuration import VoilaConfiguration
from voila.utils import filter_extension, get_page_config


federated_extensions = [{"name": "foo"}, {"name": "bar"}, {"name": "foo-bar"}]


def list_to_set(inp: List[Dict]) -> Set:
    return set([x["name"] for x in inp])


def test_filter_extension():
    extensions = filter_extension(federated_extensions=federated_extensions)
    assert list_to_set(extensions) == list_to_set(federated_extensions)


def test_filter_extension_with_disabled():
    disabled_extensions = ["bar"]
    extensions = filter_extension(
        federated_extensions=federated_extensions,
        disabled_extensions=disabled_extensions,
    )
    assert list_to_set(extensions) == set(["foo", "foo-bar"])


def test_page_config_mathjax_2_is_opt_in():
    page_config = get_page_config(
        base_url="/",
        settings={},
        log=logging.getLogger(__name__),
        voila_configuration=VoilaConfiguration(),
    )
    assert page_config["mathjaxConfig"] is None
    assert page_config["fullMathjaxUrl"] is None

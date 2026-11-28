
from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health/")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_root_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_continuous_sample_size_endpoint():
    payload = {
        "standard_deviation": 10,
        "minimum_detectable_effect": 3,
        "alpha": 0.05,
        "power": 0.80,
    }

    response = client.post(
        "/statistics/sample-size/continuous",
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()


def test_proportion_sample_size_endpoint():
    payload = {
        "baseline_rate": 0.20,
        "minimum_detectable_effect": 0.05,
        "alpha": 0.05,
        "power": 0.80,
    }

    response = client.post(
        "/statistics/sample-size/proportion",
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()


def test_mean_ab_test_endpoint():
    payload = {
        "group_a": [10, 12, 11, 13, 12],
        "group_b": [15, 16, 14, 17, 15],
        "alpha": 0.05,
    }

    response = client.post(
        "/statistics/ab-test/means",
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()


def test_multiple_testing_endpoint():
    payload = {
        "p_values": [0.01, 0.03, 0.04, 0.20, 0.60],
        "alpha": 0.05,
    }

    response = client.post(
        "/statistics/multiple-testing",
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()


def test_invalid_sample_size_request():
    payload = {
        "standard_deviation": -10,
        "minimum_detectable_effect": 3,
        "alpha": 0.05,
        "power": 0.80,
    }

    response = client.post(
        "/statistics/sample-size/continuous",
        json=payload,
    )

    assert response.status_code == 422

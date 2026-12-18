import random
import time

import requests


API_URL = "http://localhost:8000/api/events"


EVENT_TEMPLATES = [
    {
        "event_type": "Brute Force Alert",
        "severity": "CRITICAL",
        "source": "Windows Security",
        "message": (
            "Simulated multiple failed "
            "authentication attempts."
        )
    },
    {
        "event_type": "Malware Detection",
        "severity": "CRITICAL",
        "source": "Endpoint Security",
        "message": (
            "Simulated suspicious executable alert."
        )
    },
    {
        "event_type": "Suspicious DNS Query",
        "severity": "HIGH",
        "source": "DNS Monitor",
        "message": (
            "Simulated unusual DNS activity."
        )
    },
    {
        "event_type": "Port Scan Alert",
        "severity": "HIGH",
        "source": "Network IDS",
        "message": (
            "Simulated network scanning alert."
        )
    },
    {
        "event_type": "Failed Login",
        "severity": "MEDIUM",
        "source": "Windows Security",
        "message": (
            "Simulated authentication failure."
        )
    },
    {
        "event_type": "Suspicious HTTP Request",
        "severity": "MEDIUM",
        "source": "Web Application",
        "message": (
            "Simulated unusual HTTP request."
        )
    },
    {
        "event_type": "Firewall Event",
        "severity": "LOW",
        "source": "Firewall",
        "message": (
            "Simulated firewall policy event."
        )
    },
    {
        "event_type": "Successful Login",
        "severity": "INFO",
        "source": "Windows Security",
        "message": (
            "Simulated successful authentication."
        )
    },
    {
        "event_type": "System Startup",
        "severity": "INFO",
        "source": "System Monitor",
        "message": (
            "Simulated system startup event."
        )
    }
]


def generate_event():

    template = random.choice(
        EVENT_TEMPLATES
    )

    return {
        **template,
        "source_ip": (
            f"192.0.2.{random.randint(1, 254)}"
        ),
        "destination_ip": (
            f"198.51.100.{random.randint(1, 254)}"
        )
    }


def run_simulator():

    print("=" * 50)
    print("SentinelSOC 360 Event Simulator")
    print("Generating synthetic security telemetry")
    print("Press CTRL+C to stop")
    print("=" * 50)

    try:
        with requests.Session() as session:

            while True:

                event = generate_event()

                try:
                    response = session.post(
                        API_URL,
                        json=event,
                        timeout=5
                    )

                    response.raise_for_status()

                    print(
                        f"[{event['severity']}] "
                        f"{event['event_type']} | "
                        f"{event['source_ip']}"
                    )

                except requests.RequestException as e:

                    print(
                        f"Connection error: {e}"
                    )

                time.sleep(
                    random.uniform(1, 3)
                )

    except KeyboardInterrupt:

        print("\nSimulator stopped.")


if __name__ == "__main__":
    run_simulator()
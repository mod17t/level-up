## Revue · L'état des bornes de recharge

Sur Volta, un collègue ouvre une merge request : l'application des livreurs affichera les bornes de recharge qui
ont encore une place libre. Le service des bornes répond en JSON, par exemple `{"free_slots": 2}`, et il est
parfois lent ou indisponible. Voici le module ajouté.

```python
# volta/charging.py
import time
import requests

_cache = {}

def station_status(station_id, retries=3, seen=[]):
    if station_id in _cache:
        return _cache[station_id]
    for attempt in range(retries):
        try:
            r = requests.get(f"https://stations.volta.example/api/{station_id}")
            data = r.json()
            break
        except Exception:
            time.sleep(1)
    seen.append(station_id)
    _cache[station_id] = data
    return data

def available(stations):
    for s in stations:
        if station_status(s)["free_slots"] == 0:
            stations.remove(s)
    return stations
```

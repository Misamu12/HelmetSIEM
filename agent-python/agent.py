#!/usr/bin/env python3
# Agent de supervision léger en Python

import psutil
import requests
import schedule
import time
import socket
import logging
import os
from datetime import datetime

# Configuration
CONFIG = {
    "server_url": os.getenv("SERVER_URL", "http://localhost:5000/api/agent/metrics"),
    "machine_id": int(os.getenv("MACHINE_ID", "1")),
    "interval_seconds": int(os.getenv("INTERVAL_SECONDS", "30"))
}

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def get_system_metrics():
    """Récupère les métriques système"""
    try:
        # CPU
        cpu_percent = psutil.cpu_percent(interval=1)
        
        # RAM
        ram = psutil.virtual_memory()
        ram_total = ram.total // (1024 * 1024)  # MB
        ram_used = ram.used // (1024 * 1024)
        ram_free = ram.free // (1024 * 1024)
        
        # Disque
        disk = psutil.disk_usage('/')
        disk_total = disk.total // (1024 * 1024 * 1024)  # GB
        disk_used = disk.used // (1024 * 1024 * 1024)
        disk_free = disk.free // (1024 * 1024 * 1024)
        
        return {
            "cpu": cpu_percent,
            "ram_total": ram_total,
            "ram_used": ram_used,
            "ram_free": ram_free,
            "disk_total": disk_total,
            "disk_used": disk_used,
            "disk_free": disk_free,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Erreur collecte métriques: {e}")
        return None

def send_metrics():
    """Envoie les métriques au serveur"""
    metrics = get_system_metrics()
    if not metrics:
        return
    
    payload = {
        "machine_id": CONFIG["machine_id"],
        "metrics": metrics
    }
    
    try:
        response = requests.post(
            CONFIG["server_url"],
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            logger.info(f"Métriques envoyées - CPU: {metrics['cpu']}%, RAM: {metrics['ram_used']}/{metrics['ram_total']}MB")
        else:
            logger.error(f"Erreur envoi: {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        logger.error("Impossible de contacter le serveur")
    except Exception as e:
        logger.error(f"Erreur: {e}")

def main():
    """Point d'entrée principal"""
    hostname = socket.gethostname()
    logger.info(f"Agent de supervision démarré sur {hostname}")
    logger.info(f"Machine ID: {CONFIG['machine_id']}")
    logger.info(f"Serveur: {CONFIG['server_url']}")
    
    # Envoi immédiat
    send_metrics()
    
    # Planification
    schedule.every(CONFIG["interval_seconds"]).seconds.do(send_metrics)
    
    # Boucle principale
    while True:
        try:
            schedule.run_pending()
            time.sleep(1)
        except KeyboardInterrupt:
            logger.info("Arrêt de l'agent")
            break
        except Exception as e:
            logger.error(f"Erreur dans la boucle principale: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()

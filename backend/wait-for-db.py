#!/usr/bin/env python3

import socket
import time
import sys
import subprocess

host = "mysql"
port = 3306

print(f"Waiting for MySQL at {host}:{port}...")

while True:
    try:
        with socket.create_connection((host, port), timeout=1):
            print("MySQL is up!")
            break
    except OSError:
        time.sleep(1)

subprocess.run(sys.argv[1:])

from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os

# Add parent directory to path to import from server
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from server.app import app

# Vercel serverless function handler
def handler(event, context):
    return app(event, context)

# For Vercel
app = app

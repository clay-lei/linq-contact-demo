# linq-contact-demo

# Linq Contact Sharing Demo

## Overview

A full-stack Node.js application that allows users to generate and send personalized contact-sharing messages via SMS using the Linq API.

## Live Demo

https://linq-contact-demo.onrender.com

## Features

* Dynamic contact form with live message preview
* Multiple identity styles (casual, professional, poetic, etc.)
* AI-generated message copy using OpenAI (with fallback system)
* Public, shareable contact profile pages (`/contact/:id`)
* Recent send history (localStorage)
* Server-side contact persistence

## Tech Stack

* Node.js + Express
* Vanilla JavaScript (frontend)
* OpenAI API (GPT-4o-mini)
* Linq Messaging API
* Render (deployment)

## How It Works

1. User enters contact details
2. App generates a styled message (AI or template)
3. Contact is stored server-side
4. SMS is sent via Linq API
5. Recipient can view a public profile page

## Local Development

npm install
npm start

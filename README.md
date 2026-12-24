# Baggage Routing System

## Overview
A Java-based baggage routing simulation that automatically routes baggage to destination lanes based on destination and priority.

## Features

- Object-oriented Java implementation.
- Bag identification and duplicate detection.
- Priority-based baggage buffering.
- Destination lane capacity management.
- Conveyor belt readiness monitoring.
- Automatic retry of buffered baggage.
- Sensor-based baggage detection.

## Technologies Used

- Java
- Object-Oriented Programming (OOP)
- Java Collections Framework
- PriorityQueue
- HashMap
- HashSet
- Queue

## Project Structure

```
src/
├── Main.java
├── model/
│   ├── Bag.java
│   └── Priority.java
├── conveyor/
│   ├── BeltSegment.java
│   └── Diverter.java
├── lane/
│   └── DestinationLane.java
└── routing/
    ├── BaggageRouter.java
    └── Sensor.java
```

## How to Run

Open `index.html` directly in a browser, or start a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

The web interface provides bag input, lane capacity visualization, conveyor controls,
priority buffering, duplicate detection, retries, and an activity log.

### Java simulation

Compile:

```bash
javac -d out (Get-ChildItem -Recurse -Filter *.java src).FullName
```

Execute:

```bash
java -cp out Main
```

package model;

import java.util.Objects;

public class Bag {
    private final String id;
    private final String destination;
    private final Priority priority;

    public Bag(String id, String destination, Priority priority) {
        if (id == null || id.isBlank() ||
            destination == null || destination.isBlank()) {
            throw new IllegalArgumentException(
                "Bag ID and destination required"
            );
        }

        this.id = id;
        this.destination = destination;
        this.priority = Objects.requireNonNull(priority);
    }

    public String getId() {
        return id;
    }

    public String getDestination() {
        return destination;
    }

    public Priority getPriority() {
        return priority;
    }
}

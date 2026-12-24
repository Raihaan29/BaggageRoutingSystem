package lane;

import java.util.*;
import model.Bag;

public class DestinationLane {
    private final String name;
    private final int capacity;
    private final Queue<Bag> bags = new ArrayDeque<>();

    public DestinationLane(String name, int capacity) {
        if (name == null || name.isBlank())
            throw new IllegalArgumentException("Lane name required");

        if (capacity <= 0)
            throw new IllegalArgumentException(
                "Capacity must be positive"
            );

        this.name = name;
        this.capacity = capacity;
    }

    public String getName() {
        return name;
    }

    public boolean hasSpace() {
        return bags.size() < capacity;
    }

    public boolean accept(Bag bag) {
        if (!hasSpace())
            return false;

        bags.offer(bag);

        System.out.println(
            "Lane " + name + " accepted " + bag.getId()
        );

        return true;
    }
}

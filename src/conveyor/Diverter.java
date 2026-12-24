package conveyor;

import model.Bag;
import lane.DestinationLane;

public class Diverter {

    public void divert(Bag bag, DestinationLane lane) {
        if (!lane.accept(bag)) {
            throw new IllegalStateException("Lane became full");
        }
    }
}

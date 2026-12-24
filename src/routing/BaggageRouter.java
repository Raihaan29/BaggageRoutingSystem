package routing;

import java.util.*;

import model.Bag;
import model.Priority;
import conveyor.BeltSegment;
import conveyor.Diverter;
import lane.DestinationLane;

public class BaggageRouter {

    private final Map<String, DestinationLane> lanes =
        new HashMap<>();

    private final BeltSegment segment;
    private final Diverter diverter = new Diverter();

    private final PriorityQueue<Bag> buffer =
        new PriorityQueue<>(
            Comparator.comparing(Bag::getPriority)
                      .thenComparing(Bag::getId)
        );

    private final Set<String> seen = new HashSet<>();
    private final int bufferCapacity;

    public BaggageRouter(
        BeltSegment segment,
        int bufferCapacity
    ) {
        if (bufferCapacity < 0)
            throw new IllegalArgumentException();

        this.segment = segment;
        this.bufferCapacity = bufferCapacity;
    }

    public void addLane(DestinationLane lane) {
        lanes.put(lane.getName(), lane);
    }

    public void route(Bag bag) {

        if (!seen.add(bag.getId())) {
            System.out.println(
                "Rejected " + bag.getId() + ": duplicate ID"
            );
            return;
        }

        DestinationLane lane =
            lanes.get(bag.getDestination());

        if (lane == null) {
            System.out.println(
                "Rejected " + bag.getId() +
                ": unknown destination"
            );
            return;
        }

        if (!segment.isReady()) {
            bufferOrReject(bag, "belt not ready");
            return;
        }

        if (lane.hasSpace()) {
            diverter.divert(bag, lane);
        } else {
            bufferOrReject(bag, "destination lane full");
        }
    }

    private void bufferOrReject(Bag bag, String reason) {

        if (buffer.size() < bufferCapacity) {
            buffer.offer(bag);

            System.out.println(
                "Buffered " + bag.getId() + ": " + reason
            );
        } else {
            System.out.println(
                "Rejected " + bag.getId() + ": buffer full"
            );
        }
    }

    public void retryBuffered() {

        int n = buffer.size();

        while (n-- > 0) {

            Bag bag = buffer.poll();

            DestinationLane lane =
                lanes.get(bag.getDestination());

            if (segment.isReady() &&
                lane != null &&
                lane.hasSpace()) {

                diverter.divert(bag, lane);

            } else {
                buffer.offer(bag);
            }
        }
    }

    public int bufferedCount() {
        return buffer.size();
    }
}

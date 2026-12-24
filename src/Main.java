import model.Bag;
import model.Priority;

import conveyor.BeltSegment;

import lane.DestinationLane;

import routing.BaggageRouter;
import routing.Sensor;

public class Main {

    public static void main(String[] args) {

        BeltSegment segment = new BeltSegment();

        BaggageRouter router =
            new BaggageRouter(segment, 2);

        router.addLane(new DestinationLane("A", 1));
        router.addLane(new DestinationLane("B", 2));

        Sensor sensor = new Sensor(router);

        sensor.detect(
            new Bag("B101", "A", Priority.NORMAL)
        );

        sensor.detect(
            new Bag("B102", "B", Priority.PRIORITY)
        );

        sensor.detect(
            new Bag("B103", "C", Priority.NORMAL)
        );

        sensor.detect(
            new Bag("B104", "A", Priority.NORMAL)
        );

        System.out.println(
            "Buffered before retry: " +
            router.bufferedCount()
        );

        router.retryBuffered();

        System.out.println(
            "Buffered after retry: " +
            router.bufferedCount()
        );
    }
}

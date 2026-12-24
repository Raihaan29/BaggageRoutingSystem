package routing;

import model.Bag;

public class Sensor {

    private final BaggageRouter router;

    public Sensor(BaggageRouter router) {
        this.router = router;
    }

    public void detect(Bag bag) {

        System.out.println(
            "Sensor detected " + bag.getId()
        );

        router.route(bag);
    }
}

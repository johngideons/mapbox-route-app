import React, { useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import RouteDrawer from "./RoutDrawer"; // import the drawer component

const Map = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    mapboxgl.accessToken = mapboxgl.accessToken =
      import.meta.env.VITE_MAPBOX_TOKEN;

    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [39.22077606889296, -6.8506390546466385],
      zoom: 10,
    });

    map.current.on("load", () => {
      map.current.addSource("johnsaita-tiles", {
        type: "vector",
        url: "mapbox://johnsaita.b7iyw1eg",
      });

      map.current.addLayer({
        id: "johnsaita-boundary",
        type: "line",
        source: "johnsaita-tiles",
        "source-layer": "Dar_AOI_global-7xgexy",
        paint: {
          "line-color": "#FF0000",
          "line-width": 2,
        },
      });

      map.current.addLayer({
        id: "johnsaita-labels",
        type: "symbol",
        source: "johnsaita-tiles",
        "source-layer": "Dar_AOI_global-7xgexy",
        layout: {
          "text-field": ["get", "id"],
          "text-size": 12,
          "text-anchor": "center",
          "symbol-placement": "point",
          "text-allow-overlap": false,
        },
        paint: {
          "text-color": "#000000",
        },
      });
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
      {/* Route drawing component */}
      <RouteDrawer map={map} />
    </div>
  );
};

export default Map;

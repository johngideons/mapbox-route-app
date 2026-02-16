// src/RouteDrawer.jsx
import React, { useEffect, useState } from "react";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

const RouteDrawer = ({ map }) => {
  const [selectedFeatureId, setSelectedFeatureId] = useState(null);

  useEffect(() => {
    if (!map.current) return;

    map.current.on("load", () => {
      const draw = new MapboxDraw({
        displayControlsDefault: false,
        controls: { line_string: true, trash: true, direct_select: true },
      });
      map.current.addControl(draw);

      let selectedIdInternal = null;
      let drawColor = "#3407fd"; // default color
      let routeName = "";

      // Force Draw lines to use feature-state color
      const updateDrawLayers = () => {
        map.current
          .getStyle()
          .layers.filter((l) => l.id.startsWith("gl-draw") && l.type === "line")
          .forEach((layer) => {
            map.current.setPaintProperty(layer.id, "line-color", [
              "coalesce",
              ["feature-state", "color"],
              "#12e079",
            ]);
            map.current.setPaintProperty(layer.id, "line-width", 4);
          });
      };
      updateDrawLayers();
      map.current.on("styledata", updateDrawLayers);

      // Intercept the draw line button
      const lineControlButton = document.querySelector(".mapbox-gl-draw_line");
      if (lineControlButton) {
        lineControlButton.onclick = (evt) => {
          evt.preventDefault();
          evt.stopPropagation();

          // Ask user for route name
          const nameInput = prompt("Enter route name:");
          if (!nameInput) {
            alert("No route name entered. Drawing canceled.");
            return;
          }
          routeName = nameInput;

          // Ask user for route color
          const colorInput = prompt(
            "Enter line color (hex), e.g., #ff0000",
            drawColor,
          );
          if (!colorInput) {
            alert("No color selected. Drawing canceled.");
            return;
          }
          drawColor = colorInput;

          // Start drawing
          draw.changeMode("draw_line_string");
        };
      }

      // When a line is created
      map.current.on("draw.create", (e) => {
        const feature = e.features[0];
        selectedIdInternal = feature.id;
        setSelectedFeatureId(selectedIdInternal);

        // Apply color and store route name in feature-state
        map.current.setFeatureState(
          { source: "mapbox-gl-draw-cold", id: feature.id },
          { color: drawColor, name: routeName },
        );

        console.log("Route created:", {
          id: feature.id,
          name: routeName,
          color: drawColor,
        });
      });

      // When a line is selected
      map.current.on("draw.selectionchange", (e) => {
        if (e.features.length) {
          selectedIdInternal = e.features[0].id;
          setSelectedFeatureId(selectedIdInternal);

          const state = map.current.getFeatureState({
            source: "mapbox-gl-draw-cold",
            id: selectedIdInternal,
          });

          if (state.color) drawColor = state.color;
          if (state.name) routeName = state.name;
        } else {
          selectedIdInternal = null;
          setSelectedFeatureId(null);
        }
      });

      // Cleanup
      return () => {
        map.current.removeControl(draw);
        map.current.off("styledata", updateDrawLayers);
      };
    });
  }, [map]);

  return null;
};

export default RouteDrawer;

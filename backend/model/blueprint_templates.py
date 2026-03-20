"""
BuildAtlas — Blueprint Template Dataset Generator
==================================================
Generates a dataset of floor plan configurations and room layouts
for the BlueprintGenerator component.

Floor plans include:
  - Room types (bedroom, kitchen, bathroom, living_room, etc.)
  - Room dimensions (width, height, area)
  - Layout patterns (grid, linear, modular)
  - Building type templates (residential, commercial, industrial)
"""

import json
import numpy as np
import pandas as pd
from pathlib import Path

SEED = 42
np.random.seed(SEED)

ROOM_TYPES = ["bedroom", "kitchen", "bathroom", "living_room", "office", "storage", "hallway", "garage"]
BUILDING_TYPES = ["residential", "commercial", "industrial", "hospital", "school"]
LAYOUT_PATTERNS = ["grid", "linear", "modular", "organic", "courtyard"]

# Room dimension ranges (in meters)
ROOM_DIMENSIONS = {
    "bedroom": {"width": (3, 5), "length": (4, 6)},
    "kitchen": {"width": (2.5, 4), "length": (3, 5)},
    "bathroom": {"width": (1.5, 3), "length": (2, 3.5)},
    "living_room": {"width": (4, 7), "length": (5, 8)},
    "office": {"width": (3, 5), "length": (4, 6)},
    "storage": {"width": (2, 3.5), "length": (2, 4)},
    "hallway": {"width": (1, 2), "length": (3, 10)},
    "garage": {"width": (5, 8), "length": (6, 10)},
}

def generate_blueprint_dataset(n_blueprints=500):
    """Generate a dataset of floor plan templates."""
    blueprints = []
    
    for i in range(n_blueprints):
        building_type = np.random.choice(BUILDING_TYPES)
        layout = np.random.choice(LAYOUT_PATTERNS)
        num_rooms = np.random.randint(2, 15) if building_type == "residential" else np.random.randint(5, 30)
        
        # Generate total dimensions
        total_area = np.random.uniform(100, 5000)
        aspect_ratio = np.random.uniform(0.6, 1.6)
        width = np.sqrt(total_area / aspect_ratio)
        length = total_area / width
        
        # Generate room configuration
        rooms = []
        remaining_area = total_area * 0.85  # Leave 15% for walls/circulation
        
        for j in range(num_rooms):
            room_type = np.random.choice(ROOM_TYPES)
            dim_range = ROOM_DIMENSIONS[room_type]
            
            w = np.random.uniform(*dim_range["width"])
            l = np.random.uniform(*dim_range["length"])
            area = w * l
            
            if area < remaining_area:
                rooms.append({
                    "type": room_type,
                    "width": round(w, 2),
                    "length": round(l, 2),
                    "area": round(area, 2),
                    "x": np.random.uniform(0, max(0, width - w)),
                    "y": np.random.uniform(0, max(0, length - l)),
                })
                remaining_area -= area
        
        blueprint = {
            "id": f"blueprint_{i+1:04d}",
            "building_type": building_type,
            "layout_pattern": layout,
            "total_width": round(width, 2),
            "total_length": round(length, 2),
            "total_area": round(total_area, 2),
            "num_rooms": len(rooms),
            "floor_count": np.random.randint(1, 20) if building_type == "residential" else np.random.randint(1, 50),
            "rooms": rooms,
            "ceiling_height": round(np.random.uniform(2.5, 4.5), 2),
            "wall_thickness": round(np.random.uniform(0.2, 0.5), 2),
            "windows_ratio": round(np.random.uniform(0.2, 0.4), 2),
            "doors_count": len(rooms) + np.random.randint(1, 5),
            "accessibility_compliant": bool(np.random.choice([True, False], p=[0.7, 0.3])),
            "natural_light_ratio": round(np.random.uniform(0.3, 0.8), 2),
        }
        
        blueprints.append(blueprint)
    
    return blueprints

def save_blueprints(blueprints, output_path):
    """Save blueprints to JSON and CSV formats."""
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    # Save as JSON (detailed)
    json_file = output_path.parent / "blueprint_templates.json"
    with open(json_file, 'w') as f:
        json.dump(blueprints, f, indent=2)
    print(f"  ✓ Saved detailed blueprints to: {json_file}")
    
    # Save as CSV (summary)
    summary_data = []
    for bp in blueprints:
        summary_data.append({
            "blueprint_id": bp["id"],
            "building_type": bp["building_type"],
            "layout_pattern": bp["layout_pattern"],
            "total_area": bp["total_area"],
            "num_rooms": bp["num_rooms"],
            "floor_count": bp["floor_count"],
            "num_doors": bp["doors_count"],
            "num_windows": int(bp["total_area"] * bp["windows_ratio"]),
            "ceiling_height": bp["ceiling_height"],
            "accessibility_compliant": bp["accessibility_compliant"],
            "natural_light_ratio": bp["natural_light_ratio"],
        })
    
    df = pd.DataFrame(summary_data)
    df.to_csv(output_path, index=False)
    print(f"  ✓ Saved summary to: {output_path}")
    print(f"  ✓ Shape: {df.shape}")
    print(f"\n  Column summary:")
    print(df.describe().to_string())

if __name__ == "__main__":
    print("=" * 60)
    print("BuildAtlas — Blueprint Template Dataset Generator")
    print("=" * 60)
    
    print("\n[1/2] Generating floor plan templates...")
    blueprints = generate_blueprint_dataset(n_blueprints=500)
    print(f"  [OK] Generated {len(blueprints)} blueprint templates")
    
    print("\n[2/2] Saving blueprints...")
    output_csv = Path(__file__).parent / "blueprint_templates.csv"
    save_blueprints(blueprints, output_csv)
    
    print("\n✓ Done! Blueprint dataset ready for BlueprintGenerator component.")

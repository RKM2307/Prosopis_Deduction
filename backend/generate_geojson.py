import pandas as pd
import json
import joblib
import geopandas as gpd
from shapely.geometry import Point
from pathlib import Path

# -------------------------------------------------
# PATH SETUP
# -------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent

ML_DIR = BASE_DIR / "ml_assets"
FRONTEND_DATA_DIR = BASE_DIR / "frontend" / "src" / "data"

DATASET_PATH = ML_DIR / "labeled_dataset.csv"
MODEL_PATH = ML_DIR / "prosopis_rf_model.pkl"
TALUK_PATH = FRONTEND_DATA_DIR / "thoothukudi_taluks.geojson"
OUTPUT_PATH = FRONTEND_DATA_DIR / "prosopis_zones.geojson"

# -------------------------------------------------
# LOAD ML DATA & MODEL
# -------------------------------------------------
df = pd.read_csv(DATASET_PATH)
model = joblib.load(MODEL_PATH)

features = ['B2','B3','B4','B8','NDVI','SAVI','NDWI']
df['ml_risk'] = model.predict(df[features])

# -------------------------------------------------
# REMOVE SEA (NDWI MASK)
# -------------------------------------------------
df = df[df['NDWI'] <= 0].copy()

# -------------------------------------------------
# TEMPORAL FEATURE
# -------------------------------------------------
ndvi_median = df['NDVI'].median()
df['delta_ndvi'] = df['NDVI'] - ndvi_median

def severity(row):
    if (
        row['ml_risk'] == 2 and
        row['NDVI'] > 0.55 and
        row['SAVI'] > 0.6 and
        row['delta_ndvi'] > 0
    ):
        return "Severe"
    elif row['ml_risk'] >= 1:
        return "Moderate"
    else:
        return "Low"

df['severity'] = df.apply(severity, axis=1)

# -------------------------------------------------
# CONVERT POINTS TO GEODATAFRAME
# -------------------------------------------------
def geo_to_point(geo_str):
    geo = json.loads(geo_str)
    lon, lat = geo['coordinates']
    return Point(lon, lat)

df['geometry'] = df['.geo'].apply(geo_to_point)
gdf_points = gpd.GeoDataFrame(df, geometry='geometry', crs='EPSG:4326')

# -------------------------------------------------
# LOAD TALUK POLYGONS
# -------------------------------------------------
gdf_taluks = gpd.read_file(TALUK_PATH)
gdf_taluks = gdf_taluks.to_crs('EPSG:4326')

# -------------------------------------------------
# SPATIAL JOIN (POINT → TALUK)
# -------------------------------------------------
joined = gpd.sjoin(gdf_points, gdf_taluks, predicate='within', how='left')

# Fill missing taluks safely
joined['taluk'] = joined['NAME_2'].fillna("Outside Taluk")

# -------------------------------------------------
# BUILD GEOJSON FOR REACT
# -------------------------------------------------
features_geojson = []

for _, r in joined.iterrows():
    features_geojson.append({
        "type": "Feature",
        "geometry": json.loads(r['.geo']),
        "properties": {
            "severity": r['severity'],
            "taluk": r['taluk'],
            "ndvi": round(r['NDVI'], 2),
            "savi": round(r['SAVI'], 2),
            "delta_ndvi": round(r['delta_ndvi'], 2)
        }
    })

geojson = {
    "type": "FeatureCollection",
    "features": features_geojson
}

FRONTEND_DATA_DIR.mkdir(parents=True, exist_ok=True)

with open(OUTPUT_PATH, "w") as f:
    json.dump(geojson, f)

print("✅ GeoJSON with TALUK field generated:")
print(OUTPUT_PATH)

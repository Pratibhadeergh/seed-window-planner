const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("🌱 Seed Window Planner is alive!");
});
app.get("/test", (req, res) => {
  res.send("TEST ROUTE WORKS");
});

app.get("/crops", async (req, res) => {
  const { data, error } = await supabase
    .from("crop_rules")
    .select("*");

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
});
app.get("/inventory", async (req, res) => {
  const { data, error } = await supabase
    .from("seed_inventory")
    .select("*");

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
});
app.get("/planner", async (req, res) => {

  const temp = Number(req.query.temp);

  const { data: crops, error: cropError } = await supabase
    .from("crop_rules")
    .select("*");

  if (cropError) {
    return res.status(500).json(cropError);
  }

  const { data: inventory, error: inventoryError } = await supabase
    .from("seed_inventory")
    .select("*");

  if (inventoryError) {
    return res.status(500).json(inventoryError);
  }

  const matchingCropTypes = crops
    .filter(
      crop =>
        temp >= crop.min_temp &&
        temp <= crop.max_temp
    )
    .map(crop => crop.crop_type.trim());

  const recommendations = inventory.filter(seed =>
    matchingCropTypes.includes(seed.crop_type.trim())
  );
console.log("TEMP:", temp);
console.log("MATCHING CROPS:", matchingCropTypes);
  res.json(recommendations);
});
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

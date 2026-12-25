import React from "react";
import WifiIcon from "@mui/icons-material/Wifi";
import PoolIcon from "@mui/icons-material/Pool";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import FreeBreakfastIcon from "@mui/icons-material/FreeBreakfast";
import BoltIcon from "@mui/icons-material/Bolt";
import KitchenIcon from "@mui/icons-material/Kitchen";
import LaptopIcon from "@mui/icons-material/Laptop";
import SecurityIcon from "@mui/icons-material/Security";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import LocalLaundryServiceIcon from "@mui/icons-material/LocalLaundryService";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const MAP = {
  "Free WiFi": WifiIcon,
  "Private Pool": PoolIcon,
  "Free Parking": LocalParkingIcon,
  "Breakfast Included": FreeBreakfastIcon,
  "Backup Power / Solar": BoltIcon,
  Kitchen: KitchenIcon,
  Workspace: LaptopIcon,
  "24/7 Security": SecurityIcon,
  Housekeeping: CleaningServicesIcon,
  "Washer / Dryer": LocalLaundryServiceIcon,
};

export default function AmenityIcon({ name, ...props }) {
  const Icon = MAP[name] || CheckCircleIcon;
  return <Icon {...props} />;
}
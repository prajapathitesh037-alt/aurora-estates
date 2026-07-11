const propertyImages = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c", // Luxury house
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9", // Modern villa
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750", // Waterfront house
  "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf", // Modern house with pool
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914", // Luxury mansion
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6", // Estate with pool
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab", // Commercial office building
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00", // Glass tower
  "https://images.unsplash.com/photo-1464938050520-ef2270bb8ce8", // Skyline view
  "https://images.unsplash.com/photo-1513694203232-719a280e022f", // Editorial interior
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688", // Luxury penthouse interior
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae", // Minimalist concrete architecture
  "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd", // Sky residence view
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c", // Luxury kitchen/dining
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d", // Luxury bathroom
  "https://images.unsplash.com/photo-1513584684374-8bab748fbf90", // Smart home exterior
  "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6", // Modern brick house
  "https://images.unsplash.com/photo-1523217582562-09d0def993a6", // Luxury wood/concrete villa
  "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b", // Mediterranean waterfront estate
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511"  // Family luxury home
];

const locations = [
  "Dubai", "Mumbai", "Gurugram", "Bangalore", 
  "Pune", "Hyderabad", "Noida", "Goa", 
  "Abu Dhabi", "Delhi NCR", "Chennai", "Ahmedabad"
];

const categories = [
  "Luxury Apartments", "Villas", "Commercial", "Waterfront",
  "Sky Residences", "Plots", "Retail Spaces", "Farmhouses",
  "Smart Homes", "Penthouses", "Affordable Luxury", "Upcoming Projects"
];

const baseTitles = [
  "Aurora Skyline Residences",
  "The Palm Court Villas",
  "Marina Glass Towers",
  "Celeste Business Park",
  "Emerald Heights",
  "The Horizon Penthouses",
  "One Boulevard Residences",
  "The Whitefield Estate",
  "Azure Bay Villas",
  "Capital Square Commercial",
  "Lakefront Signature Homes",
  "Solaris Smart Residences",
  "Regency Wood Mansions",
  "Nova Sky Suites",
  "Aero Retail Plaza",
  "Verdant Plots",
  "Equinox Waterfront Estate",
  "Iconic Glass Corporate Center",
  "Opulent Green Farmhouse",
  "Radiant Smart Villa"
];

const statuses = ["Ready to Move", "Under Construction", "New Launch", "Sold Out"];

const generateProperties = () => {
  const list = [];
  // Generate 60 unique property items
  for (let i = 1; i <= 60; i++) {
    const titleBase = baseTitles[(i - 1) % baseTitles.length];
    const category = categories[(i - 1) % categories.length];
    const location = locations[(i - 1) % locations.length];
    
    // Create unique variations of title based on location/number
    let title = `${titleBase}`;
    if (i > baseTitles.length) {
      const suffix = Math.floor(i / baseTitles.length) + 1;
      title = title.replace(/(Residences|Villas|Towers|Heights|Penthouses|Estate|Mansions|Suites|Plaza|Homes)/, `$1 Tower ${suffix}`);
    }
    
    const priceMin = (2.5 + (i % 8) * 1.5).toFixed(1);
    const priceMax = (parseFloat(priceMin) + 2.0 + (i % 5) * 1.2).toFixed(1);
    const priceRange = `$${priceMin}M - $${priceMax}M`;
    
    const imageBase = propertyImages[(i - 1) % propertyImages.length];
    // Optimize images with Unsplash queries
    const image = `${imageBase}?auto=format&fit=crop&w=1200&q=85`;
    const thumbnail = `${imageBase}?auto=format&fit=crop&w=150&h=200&q=70`;
    
    const status = statuses[i % statuses.length];
    
    list.push({
      id: i,
      title: title,
      category: category,
      location: location,
      priceRange: priceRange,
      image: image,
      thumbnail: thumbnail,
      status: status
    });
  }
  return list;
};

window.properties = generateProperties();
console.log(`Loaded ${window.properties.length} properties.`);

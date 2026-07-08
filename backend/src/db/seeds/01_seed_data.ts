import { Knex } from "knex";
import * as bcrypt from "bcryptjs";

export async function seed(knex: Knex): Promise<void> {
  // Deletes ALL existing entries in dependent order
  await knex("inquiries").del();
  await knex("properties").del();
  await knex("users").del();

  // Create hashed password for seed users
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Insert Mock Users
  const users = [
    {
      id: "11111111-1111-1111-1111-111111111111",
      email: "john@example.com",
      password: hashedPassword,
      name: "John Doe",
    },
    {
      id: "22222222-2222-2222-2222-222222222222",
      email: "jane@example.com",
      password: hashedPassword,
      name: "Jane Smith",
    },
    {
      id: "33222222-2222-2222-2222-222222222223",
      email: "agent@example.com",
      password: hashedPassword,
      name: "Apex Realty",
    },
  ];

  await knex("users").insert(users);

  // List of high-quality property pictures from Unsplash
  const images = [
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80",
  ];

  const cities = ["Bangalore", "Chennai", "Mumbai", "Delhi", "Hyderabad"];
  const propertyTypes = ["Apartment", "House", "Villa", "Penthouse"];
  
  const locationsByCity: Record<string, string[]> = {
    Bangalore: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout", "Jayanagar"],
    Chennai: ["Adyar", "Nungambakkam", "Velachery", "OMR", "Mylapore"],
    Mumbai: ["Bandra West", "Andheri East", "Juhu", "South Bombay", "Worli"],
    Delhi: ["Vasant Kunj", "Saket", "Greater Kailash", "Connaught Place", "Dwarka"],
    Hyderabad: ["Gachibowli", "Jubilee Hills", "Banjara Hills", "Madhapur", "Kondapur"],
  };

  const adjs = ["Luxurious", "Modern", "Spacious", "Serene", "Elegant", "Premium", "Charming", "Cozy", "Grand", "Stunning"];
  const nouns = ["Meadows", "Residency", "Heights", "Boulevard", "Oasis", "Vistas", "Retreat", "Estates", "Enclave", "Castle"];

  const properties = [];

  for (let i = 1; i <= 50; i++) {
    const city = cities[i % cities.length];
    const locations = locationsByCity[city];
    const location = locations[i % locations.length];
    const type = propertyTypes[i % propertyTypes.length];
    
    const adj = adjs[(i * 3) % adjs.length];
    const noun = nouns[(i * 7) % nouns.length];
    const title = `${adj} ${type === "House" ? "Home" : type} at ${noun}`;
    
    const owner = users[i % users.length];
    const bedrooms = (i % 4) + 1; // 1 to 4 BHK
    
    // Price range: 25 Lakhs to 6 Crores
    const basePrice = 2500000;
    const priceMultiplier = (i * 11) % 20; 
    const price = basePrice + (priceMultiplier * 3000000) + (bedrooms * 1000000);

    const description = `This beautiful ${bedrooms} BHK ${type.toLowerCase()} is situated in the premium locality of ${location}, ${city}. It features modern amenities, excellent connectivity, spacious interiors, and is designed with great attention to detail. Perfect for families looking for a clean, secure, and vibrant neighborhood. Includes fully fitted modular kitchen, high-quality sanitaryware, and balcony with open views.`;

    const img1 = images[(i) % images.length];
    const img2 = images[(i + 1) % images.length];
    const propImages = JSON.stringify([img1, img2]);

    properties.push({
      owner_id: owner.id,
      title,
      description,
      city,
      location,
      price,
      type,
      bedrooms,
      images: propImages,
    });
  }

  await knex("properties").insert(properties);
}

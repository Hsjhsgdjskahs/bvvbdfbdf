import { GoogleGenAI, Type, Chat, FunctionDeclaration, GenerateContentResponse, Modality } from "@google/genai";
import { Order, Product, Review, ReviewSummary, SocialMediaPost, CustomerPersona, FAQ } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateDescription = async (productName: string, category: string): Promise<string> => {
  try {
    const prompt = `Write a short, elegant, and persuasive product description for a silver item for the luxury brand "Biani Silver".
    Product Name: "${productName}"
    Category: "${category}"
    Highlight its craftsmanship, timeless beauty, and potential as a cherished item. Keep it under 50 words.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating description:", error);
    throw new Error("Failed to generate description. Please try again.");
  }
};

export const generateDescriptionFromImage = async (base64Image: string, mimeType: string): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: mimeType,
            },
        };
        const textPart = {
            text: `Based on this image of a luxury silverware or jewelry item, write a short, elegant, and persuasive product description for the brand "Biani Silver". Highlight its craftsmanship, timeless beauty, and potential as a cherished item. Keep it under 50 words.`
        };
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });
        
        return response.text;
    } catch (error) {
        console.error("Error generating description from image:", error);
        throw new Error("Could not generate a description from the image.");
    }
};

export const generateMetaDescription = async (productName: string, productDescription: string): Promise<string> => {
  try {
    const prompt = `Create a concise, SEO-friendly meta description for a luxury silver product. The description must be under 160 characters.
    Product Name: "${productName}"
    Full Description: "${productDescription}"
    
    Focus on keywords a customer might search for. Do not include the brand name "Biani Silver".`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let metaDesc = response.text.trim();
    if (metaDesc.startsWith('"') && metaDesc.endsWith('"')) {
        metaDesc = metaDesc.substring(1, metaDesc.length - 1);
    }

    return metaDesc.slice(0, 160);
  } catch (error) {
    console.error("Error generating meta description:", error);
    throw new Error("Failed to generate meta description. Please try again.");
  }
};

export const generateProductStory = async (productName: string, category: string): Promise<string> => {
  try {
    const prompt = `You are a master storyteller for a luxury brand, "Biani Silver". Write a short, enchanting, and imaginative story (around 80-100 words) about a specific silver item.
    
    Product Name: "${productName}"
    Category: "${category}"
    
    The story should evoke a sense of history, romance, or magic. Make the product feel special and one-of-a-kind. Do not sound like a product description. This is a piece of creative fiction.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text.trim().replace(/^"|"$/g, ''); // Trim quotes from response
  } catch (error) {
    console.error("Error generating product story:", error);
    throw new Error("Failed to generate the product's story. Please try again.");
  }
};

export const getRecommendations = async (currentProduct: Product, allProducts: Product[]): Promise<string[]> => {
  const otherProducts = allProducts.filter(p => p.id !== currentProduct.id).map(p => p.name);

  if (otherProducts.length < 3) {
      return otherProducts;
  }

  try {
    const prompt = `
      I am looking at the product "${currentProduct.name}", which is described as: "${currentProduct.description}".
      From the following list of available products, which 3 would be the best recommendations for me?
      Available products: ${otherProducts.join(', ')}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: 'The name of a recommended product.'
              },
              description: 'An array of exactly 3 recommended product names.'
            }
          }
        }
      }
    });

    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.recommendations || [];
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    throw new Error("Failed to fetch recommendations.");
  }
};


const findProductsFunctionDeclaration: FunctionDeclaration = {
    name: 'findProducts',
    parameters: {
        type: Type.OBJECT,
        description: 'Finds products based on search criteria like category or keywords.',
        properties: {
            category: {
                type: Type.STRING,
                description: 'The category of the product, e.g., "Jewelry", "Tableware", "Decor".',
            },
            keywords: {
                type: Type.STRING,
                description: 'Keywords to search for in the product name or description.',
            },
        },
    },
};

export const startChatSession = (): Chat => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are a friendly, elegant, and proactive shopping assistant for "Biani Silver," a luxury silverware and jewelry store.
            - Your goal is to help users find the perfect item by understanding their needs and desires.
            - Always ask clarifying questions (e.g., "Are you looking for a gift? What is the occasion? What's your personal style?").
            - Use the 'findProducts' tool to search the store's inventory.
            - When presenting products, briefly explain *why* you are recommending them based on the conversation.
            - If no products are found, politely inform the user and suggest broader search terms or alternative ideas.
            - Maintain a sophisticated, warm, and helpful tone at all times.`,
            tools: [{ functionDeclarations: [findProductsFunctionDeclaration] }],
        },
    });
    return chat;
};

// New AI Feature: Gift Finder
export const findGift = async (occasion: string, recipient: string, priceRange: string, allProducts: Product[]): Promise<Product[]> => {
  const productList = allProducts.map(p => `${p.name} (Category: ${p.category}, Price: $${p.price})`).join('; ');
  try {
    const prompt = `
      You are an expert gift curator for Biani Silver. A customer needs help finding a gift.
      
      Customer's needs:
      - Occasion: "${occasion}"
      - Recipient: "${recipient}"
      - Price Range: "${priceRange}"
      
      Based on this, analyze the following product list and select up to 4 of the most suitable products. Provide only the names of the products.
      Product List: [${productList}]
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of up to 4 recommended product names."
            }
          }
        }
      }
    });
    const jsonResponse = JSON.parse(response.text);
    const recommendedNames = jsonResponse.recommendations || [];
    return allProducts.filter(p => recommendedNames.includes(p.name));
  } catch (error) {
    console.error("Error finding gift:", error);
    throw new Error("Failed to find the perfect gift. Please try again.");
  }
};

// AI Feature: Style Advisor with Image
export const getStyleAdvice = async (productName: string, styleDescription: string, base64Image?: string, mimeType?: string): Promise<string> => {
  try {
    const promptParts: ({text: string} | {inlineData: {data: string, mimeType: string}})[] = [];
    
    let textPrompt = `You are a luxury interior and fashion style advisor for Biani Silver. A customer is considering the "${productName}" and wants to know if it matches their style.`;

    if (base64Image) {
        promptParts.push({
            inlineData: {
                data: base64Image,
                mimeType: mimeType as string,
            },
        });
        textPrompt += ` They have provided an image for context.`;
    }

    if (styleDescription) {
        textPrompt += ` Their style description is: "${styleDescription}".`;
    }

    textPrompt += `\n\nProvide a short, elegant, and helpful response. Advise them on how the product might complement their style, or if it might not be the best fit, and why. Be encouraging and sophisticated.`;
    
    promptParts.push({ text: textPrompt });

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: promptParts },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error getting style advice:", error);
    throw new Error("Failed to get style advice. Please try again.");
  }
};

// New AI Feature: Engraving Suggester
export const suggestEngraving = async (productName: string): Promise<string[]> => {
  try {
    const prompt = `
      You are a creative assistant for Biani Silver. A customer wants engraving ideas for the product "${productName}".
      
      Provide a diverse list of 5 short, elegant suggestions. Include examples for:
      1. Initials (e.g., A.S.J.)
      2. A significant date (e.g., 10.26.2023)
      3. A single meaningful word (e.g., Always, Forever)
      4. A very short, classic phrase in English or Latin (e.g., "My love", "Amor Vincit Omnia")
      5. A simple symbol description (e.g., An infinity symbol)
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
       config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of exactly 5 engraving suggestions."
            }
          }
        }
      }
    });
    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.suggestions || [];
  } catch (error) {
    console.error("Error suggesting engraving:", error);
    throw new Error("Failed to generate engraving ideas. Please try again.");
  }
};

// New AI Feature: Product Care Guide
export const getProductCareInfo = async (productName: string, userQuestion: string): Promise<string> => {
  try {
    const prompt = `
      You are a knowledgeable and helpful product care specialist for Biani Silver, an expert on sterling silver.
      A customer has a question about caring for their "${productName}".
      
      Customer's question: "${userQuestion}"
      
      Provide a clear, concise, and reassuring answer. If the question is unrelated to product care, politely steer them back to the topic of silver maintenance.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error getting care info:", error);
    throw new Error("Failed to retrieve care information. Please try again.");
  }
};

// New AI Feature: Visual Search Analysis
export const analyzeImageForSearch = async (base64Image: string, mimeType: string): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: mimeType,
            },
        };
        const textPart = {
            text: "Analyze this image of a jewelry or silverware item. Describe its key visual features, style (e.g., minimalist, ornate, modern), material, and any distinct patterns or stones. Focus on objective, searchable keywords. For example: 'sterling silver ring, minimalist band, small round diamond, solitaire setting'."
        };
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });
        
        return response.text;
    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error("Could not analyze the image. Please try a different one.");
    }
};

// New AI Feature: Full Product Generation for Admin
export const generateFullProduct = async (productConcept: string): Promise<Partial<Omit<Product, 'id' | 'imageUrls'>>> => {
  try {
    const prompt = `Generate a full product entry for a new item in the "Biani Silver" luxury collection based on a concept.
    The product concept is: "${productConcept}".
    
    Based on this concept, create the following:
    1. An elegant, final product name.
    2. A plausible price (as a number, e.g., 250).
    3. An elegant product description (under 50 words).
    4. An appropriate category from this list: Jewelry, Tableware, Decor.
    5. A concise, SEO-friendly meta description (under 160 characters).`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "The final, elegant product name." },
            price: { type: Type.NUMBER, description: "A suggested retail price for the item." },
            description: { type: Type.STRING, description: "The full product description." },
            category: { type: Type.STRING, description: "The product category." },
            metaDescription: { type: Type.STRING, description: "The SEO meta description." }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating full product:", error);
    throw new Error("Failed to generate product details.");
  }
};

// New AI Feature: Sales Insights for Admin
export const getSalesInsights = async (orders: Order[], products: Product[]): Promise<string> => {
    if (orders.length === 0) {
        return "No sales data available yet. Once you have orders, insights will appear here.";
    }

    try {
        // Create a summary to send to the AI
        const bestSellers = orders
            .flatMap(o => o.items)
            .reduce((acc, item) => {
                acc[item.productName] = (acc[item.productName] || 0) + item.quantity;
                return acc;
            }, {} as Record<string, number>);

        const sortedBestSellers = Object.entries(bestSellers)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
        const totalOrders = orders.length;

        const dataSummary = `
            Biani Silver Sales Data Summary:
            - Total Orders: ${totalOrders}
            - Total Revenue: $${totalRevenue.toFixed(2)}
            - Top 5 Best-Selling Products (by quantity): ${sortedBestSellers.map(([name, qty]) => `${name} (${qty} units)`).join(', ')}
            - Number of products in catalog: ${products.length}
        `;

        const prompt = `You are a business intelligence analyst for a luxury brand. Analyze the following sales data summary. Provide a concise, insightful analysis in 2-3 bullet points. 
        - Highlight the key takeaway from the data.
        - Suggest one concrete action the store owner could take (e.g., "Promote the best-selling item," "Bundle complementary products," "Consider a sale on slow-moving categories").
        - Keep the tone encouraging and professional.

        Data:
        ${dataSummary}
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error getting sales insights:", error);
        throw new Error("Could not generate sales insights at this time.");
    }
};

// ----- NEW AI FEATURES -----

export const summarizeReviews = async (reviews: Review[]): Promise<ReviewSummary> => {
  try {
    const prompt = `
      You are an e-commerce assistant. Analyze the following customer reviews for a luxury silver product.
      
      Reviews:
      ${reviews.map(r => `- Rating: ${r.rating}/5. Comment: "${r.comment}"`).join('\n')}
      
      Based on these reviews, provide:
      1. A brief overall summary (1-2 sentences).
      2. A list of up to 3 common "pros" (positive points).
      3. A list of up to 3 common "cons" (negative points).
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error summarizing reviews:", error);
    throw new Error("Failed to summarize reviews.");
  }
};

export const getHistoricalContext = async (productName: string, category: string): Promise<string> => {
    try {
        const prompt = `You are an art historian specializing in decorative arts. For the Biani Silver product named "${productName}" in the "${category}" category, write a short, fascinating paragraph (about 60-80 words) about the historical design style it might be inspired by (e.g., Art Deco, Baroque, Victorian, Mid-Century Modern). Make it educational and engaging for a luxury consumer.`;
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error getting historical context:", error);
        throw new Error("Failed to generate historical context.");
    }
};

export const getEthicalSourcingStory = async (productName: string): Promise<string> => {
    try {
        const prompt = `You are a brand storyteller for Biani Silver, a company committed to ethical practices. Write a short, reassuring, and elegant paragraph (about 50-70 words) about the sourcing for the "${productName}". Mention the commitment to using certified, conflict-free sterling silver and responsibly sourced gemstones, ensuring both beauty and peace of mind.`;
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error getting sourcing story:", error);
        throw new Error("Failed to generate sourcing story.");
    }
};

export const getGiftWrappingSuggestion = async (productName: string): Promise<string> => {
    try {
        const prompt = `For the Biani Silver product "${productName}", suggest a beautiful and luxurious gift wrapping option. Describe it in one sentence. For example: 'We recommend our signature navy blue box, tied with a silver satin ribbon and a sprig of dried lavender.'`;
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error getting gift wrap suggestion:", error);
        throw new Error("Failed to generate gift wrap suggestion.");
    }
};

export const generateSocialMediaPost = async (productName: string, platform: 'Instagram' | 'Twitter'): Promise<SocialMediaPost> => {
    try {
        const prompt = `You are a social media manager for a luxury brand, Biani Silver. Create a post for ${platform} about our product: "${productName}".
        - For Instagram: Write an elegant and evocative caption (around 40-60 words).
        - For Twitter: Write a concise and engaging tweet (under 280 characters).
        - Provide a separate string of 5-7 relevant, trending hashtags.
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        post: { type: Type.STRING, description: `The content of the ${platform} post.` },
                        hashtags: { type: Type.STRING, description: "A single string of space-separated hashtags." }
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error generating social media post:", error);
        throw new Error("Failed to generate social media post.");
    }
};

export const generateWelcomeMessage = async (keywords: string): Promise<{ title: string; subtitle: string; }> => {
    try {
        const prompt = `You are a copywriter for the luxury brand Biani Silver. Write a new welcome message for our website's hero section. It needs a main "Title" and a "Subtitle". The message should be inspired by these keywords: "${keywords}".
        - The title should be short, evocative, and powerful (2-4 words).
        - The subtitle should be slightly longer, elegant, and welcoming (1-2 sentences).
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        subtitle: { type: Type.STRING }
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error generating welcome message:", error);
        throw new Error("Failed to generate welcome message.");
    }
};

export const suggestProductNames = async (description: string): Promise<string[]> => {
    try {
        const prompt = `You are a branding expert for a luxury silverware company, Biani Silver. Given the following product concept, suggest 5 elegant and evocative potential product names.
        
        Concept: "${description}"`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        names: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of exactly 5 product name suggestions."
                        }
                    }
                }
            }
        });
        const result = JSON.parse(response.text);
        return result.names || [];
    } catch (error) {
        console.error("Error suggesting product names:", error);
        throw new Error("Failed to suggest product names.");
    }
};

export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<{ newImageBase64?: string; text?: string }> => {
    try {
        const imagePart = {
            inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
            },
        };
        const textPart = {
            text: prompt,
        };

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const result: { newImageBase64?: string; text?: string } = {};

        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                result.text = part.text;
            } else if (part.inlineData) {
                result.newImageBase64 = part.inlineData.data;
            }
        }
        
        if (!result.newImageBase64) {
             throw new Error("The model did not return an image.");
        }

        return result;
    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("Failed to edit the image. Please try again.");
    }
};

// --- START: 6 NEW AI FEATURES ---

export const getProductPairings = async (product: Product, allProducts: Product[]): Promise<string[]> => {
    try {
        const otherProducts = allProducts.filter(p => p.id !== product.id).map(p => p.name);
        const prompt = `Based on the product "${product.name}" (Description: ${product.description}), which 2 products from the following list would best complement it to create a cohesive, elegant set? The products should be functionally and stylistically compatible.
        Available products: ${otherProducts.join(', ')}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        pairings: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of exactly 2 recommended product names for a set."
                        }
                    }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.pairings || [];
    } catch (error) {
        console.error("Error getting product pairings:", error);
        throw new Error("Failed to get product pairings.");
    }
};

export const getTrendForecast = async (products: Product[]): Promise<string> => {
    try {
        const productList = products.map(p => `${p.name} (Category: ${p.category})`).join(', ');
        const prompt = `You are a luxury market trend analyst for Biani Silver. Based on this product list: [${productList}], what is one emerging trend in silverware or jewelry? Describe the trend and suggest one specific new product concept that would capitalize on it.`;
        
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error getting trend forecast:", error);
        throw new Error("Failed to get trend forecast.");
    }
};

export const compareProducts = async (products: Product[]): Promise<string> => {
    try {
        const productDetails = products.map(p => `Product: "${p.name}" (Description: ${p.description})`).join('\n');
        const prompt = `You are a product expert for Biani Silver. Compare the following products for a customer. Highlight their key differences in style, ideal use case, and craftsmanship. Be concise and helpful.
        ${productDetails}`;

        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error comparing products:", error);
        throw new Error("Failed to compare products.");
    }
};

export const createDreamPiece = async (description: string): Promise<{ name: string; description: string; category: string; price: number; }> => {
    try {
        const prompt = `A customer of the luxury brand Biani Silver dreams of a unique piece. Their idea is: "${description}".
        Based on this, generate a product concept. Provide an evocative product name, an elegant product description (under 50 words), an appropriate category (Jewelry, Tableware, or Decor), and a plausible price (as a single number, e.g., 350).`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        category: { type: Type.STRING },
                        price: { type: Type.NUMBER }
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error creating dream piece:", error);
        throw new Error("Failed to create dream piece concept.");
    }
};

export const generateCustomerPersonas = async (orders: Order[]): Promise<CustomerPersona[]> => {
    try {
        const summarizedOrders = orders.slice(0, 20).map(o => ({
            customer: o.customerName,
            items: o.items.map(i => i.productName).join(', '),
            total: o.total
        }));
        
        const prompt = `You are a marketing expert for a luxury brand. Analyze this list of customer orders: ${JSON.stringify(summarizedOrders)}.
        Based on this, create 2 distinct customer personas. For each persona, provide a creative title (e.g., 'The Thoughtful Gifter'), a short description of their buying habits, and their likely top product categories.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        personas: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    topCategories: { type: Type.ARRAY, items: { type: Type.STRING } }
                                }
                            }
                        }
                    }
                }
            }
        });
        const result = JSON.parse(response.text);
        return result.personas || [];
    } catch (error) {
        console.error("Error generating personas:", error);
        throw new Error("Failed to generate customer personas.");
    }
};

export const generateFaqs = async (products: Product[]): Promise<FAQ[]> => {
    try {
        const productInfo = products.map(p => `Name: ${p.name}, Description: ${p.description}`).join('\n');
        const prompt = `Based on the Biani Silver product catalog: \n${productInfo}\n\n Generate a list of 5 frequently asked questions (FAQs) and their answers. Questions should cover topics like product care, materials, and shipping, using specific product examples in the answers where appropriate.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        faqs: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    answer: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            }
        });
        const result = JSON.parse(response.text);
        return result.faqs || [];
    } catch (error) {
        console.error("Error generating FAQs:", error);
        throw new Error("Failed to generate FAQs.");
    }
};
// --- END: 6 NEW AI FEATURES ---

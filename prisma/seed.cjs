// CommonJS Prisma seed script
const { PrismaClient, Role } = require("@prisma/client")
const bcrypt = require("bcryptjs")

const prisma = new PrismaClient()

async function main() {
    const users = [
        { email: "admin@ict.gov.zw", name: "System Administrator", role: Role.ADMIN, password: "admin123" },
        { email: "educator@ict.gov.zw", name: "John Educator", role: Role.EDUCATOR, password: "educator123" },
        { email: "student@ict.gov.zw", name: "Jane Student", role: Role.STUDENT, password: "student123" },
    ]

    for (const u of users) {
        const hash = await bcrypt.hash(u.password, 10)
        await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: {
                email: u.email,
                name: u.name,
                role: u.role,
                passwordHash: hash,
                isActive: true,
            },
        })
    }

    // Get the educator and admin users for creating content
    const educator = await prisma.user.findUnique({ where: { email: "educator@ict.gov.zw" } })
    const admin = await prisma.user.findUnique({ where: { email: "admin@ict.gov.zw" } })

    if (educator) {
        const resources = [
            {
                title: "Introduction to Web Development",
                description: "Learn the fundamentals of HTML, CSS, and JavaScript for building modern websites.",
                category: "Web Development",
                fileType: "video/mp4",
                fileUrl: "/placeholder.mp4",
                tags: ["HTML", "CSS", "JavaScript", "Web Development"],
                status: "published"
            },
            {
                title: "Python Programming Basics",
                description: "A comprehensive guide to Python programming for beginners.",
                category: "Programming",
                fileType: "application/pdf",
                fileUrl: "/placeholder.pdf",
                tags: ["Python", "Programming", "Beginner"],
                status: "published"
            },
            {
                title: "Cybersecurity Fundamentals",
                description: "Essential cybersecurity concepts and best practices for protecting digital assets.",
                category: "Security",
                fileType: "application/pdf",
                fileUrl: "/placeholder.pdf",
                tags: ["Cybersecurity", "Security", "Best Practices"],
                status: "published"
            },
            {
                title: "Database Design and Management",
                description: "Learn how to design and manage relational databases effectively.",
                category: "Database",
                fileType: "video/mp4",
                fileUrl: "/placeholder.mp4",
                tags: ["Database", "SQL", "Design"],
                status: "published"
            },
            {
                title: "Mobile App Development with React Native",
                description: "Build cross-platform mobile applications using React Native.",
                category: "Mobile Development",
                fileType: "video/mp4",
                fileUrl: "/placeholder.mp4",
                tags: ["React Native", "Mobile", "JavaScript"],
                status: "published"
            },
            {
                title: "Cloud Computing with AWS",
                description: "Introduction to Amazon Web Services and cloud computing concepts.",
                category: "Cloud Computing",
                fileType: "application/pdf",
                fileUrl: "/placeholder.pdf",
                tags: ["AWS", "Cloud", "Infrastructure"],
                status: "published"
            },
            {
                title: "Data Science with Python",
                description: "Learn data analysis, visualization, and machine learning with Python.",
                category: "Data Science",
                fileType: "video/mp4",
                fileUrl: "/placeholder.mp4",
                tags: ["Data Science", "Python", "Machine Learning"],
                status: "published"
            },
            {
                title: "Network Administration",
                description: "Comprehensive guide to network setup, configuration, and troubleshooting.",
                category: "Networking",
                fileType: "application/pdf",
                fileUrl: "/placeholder.pdf",
                tags: ["Networking", "Administration", "TCP/IP"],
                status: "published"
            }
        ]

        for (const resource of resources) {
            // Check if resource already exists
            const existing = await prisma.resource.findFirst({
                where: {
                    title: resource.title,
                    category: resource.category
                }
            })

            if (!existing) {
                await prisma.resource.create({
                    data: {
                        ...resource,
                        uploadedById: educator.id,
                        downloads: Math.floor(Math.random() * 100)
                    }
                })
            }
        }
    }

    // Create sample news articles
    if (admin) {
        const newsArticles = [
            {
                title: "Zimbabwe Launches National Digital Transformation Initiative",
                content: `
                    <h2>Revolutionizing Zimbabwe's Digital Landscape</h2>
                    <p>The Government of Zimbabwe has announced a comprehensive digital transformation initiative aimed at modernizing the country's ICT infrastructure and promoting digital literacy among citizens.</p>
                    
                    <h3>Key Objectives</h3>
                    <ul>
                        <li>Expand broadband connectivity to rural areas</li>
                        <li>Implement e-government services</li>
                        <li>Promote digital skills training</li>
                        <li>Support local tech startups</li>
                    </ul>
                    
                    <p>This initiative represents a significant step forward in Zimbabwe's journey towards becoming a digitally-enabled nation, with particular focus on bridging the digital divide and ensuring inclusive access to technology.</p>
                `,
                excerpt: "The Government of Zimbabwe has announced a comprehensive digital transformation initiative aimed at modernizing the country's ICT infrastructure and promoting digital literacy among citizens.",
                category: "policy",
                tags: ["Digital Transformation", "Government", "ICT Policy"],
                isPublished: true,
                featured: true,
                imageUrl: "/digital-transformation-zimbabwe.jpg"
            },
            {
                title: "New Cybersecurity Training Program Launched",
                content: `
                    <h2>Strengthening Digital Security in Zimbabwe</h2>
                    <p>The ICT Portal has launched a comprehensive cybersecurity training program designed to equip professionals and students with essential security skills.</p>
                    
                    <h3>Program Features</h3>
                    <ul>
                        <li>Hands-on practical exercises</li>
                        <li>Industry-recognized certifications</li>
                        <li>Expert-led workshops</li>
                        <li>Real-world case studies</li>
                    </ul>
                    
                    <p>With cyber threats on the rise globally, this program addresses the critical need for skilled cybersecurity professionals in Zimbabwe's growing digital economy.</p>
                `,
                excerpt: "The ICT Portal has launched a comprehensive cybersecurity training program designed to equip professionals and students with essential security skills.",
                category: "education",
                tags: ["Cybersecurity", "Training", "Professional Development"],
                isPublished: true,
                featured: false,
                imageUrl: "/cybersecurity-awareness.jpg"
            },
            {
                title: "5G Network Infrastructure Development Update",
                content: `
                    <h2>Advancing Zimbabwe's 5G Capabilities</h2>
                    <p>Recent developments in Zimbabwe's 5G network infrastructure show promising progress towards enhanced connectivity and digital services.</p>
                    
                    <h3>Current Status</h3>
                    <p>The rollout includes major urban centers with plans for gradual expansion to rural areas. Key benefits include:</p>
                    <ul>
                        <li>Faster internet speeds</li>
                        <li>Improved mobile connectivity</li>
                        <li>Enhanced IoT capabilities</li>
                        <li>Better emergency services</li>
                    </ul>
                    
                    <p>This infrastructure development supports Zimbabwe's vision of becoming a regional technology hub and enables new opportunities for innovation and economic growth.</p>
                `,
                excerpt: "Recent developments in Zimbabwe's 5G network infrastructure show promising progress towards enhanced connectivity and digital services.",
                category: "technology",
                tags: ["5G", "Infrastructure", "Connectivity"],
                isPublished: true,
                featured: true,
                imageUrl: "/5g-network-zimbabwe.jpg"
            },
            {
                title: "AI Research Center Opens in Harare",
                content: `
                    <h2>Pioneering Artificial Intelligence Research in Zimbabwe</h2>
                    <p>A new state-of-the-art AI research center has opened in Harare, marking a significant milestone in Zimbabwe's technology development.</p>
                    
                    <h3>Research Focus Areas</h3>
                    <ul>
                        <li>Machine learning applications</li>
                        <li>Natural language processing</li>
                        <li>Computer vision</li>
                        <li>AI for social good</li>
                    </ul>
                    
                    <p>The center aims to foster innovation, support local talent, and contribute to solving real-world challenges through artificial intelligence research and development.</p>
                `,
                excerpt: "A new state-of-the-art AI research center has opened in Harare, marking a significant milestone in Zimbabwe's technology development.",
                category: "innovation",
                tags: ["Artificial Intelligence", "Research", "Innovation"],
                isPublished: true,
                featured: false,
                imageUrl: "/ai-research-center.jpg"
            },
            {
                title: "Digital Skills Training Reaches 10,000 Students",
                content: `
                    <h2>Milestone Achievement in Digital Education</h2>
                    <p>The national digital skills training program has successfully reached 10,000 students across Zimbabwe, providing essential technology education to the next generation.</p>
                    
                    <h3>Program Impact</h3>
                    <ul>
                        <li>Basic computer literacy</li>
                        <li>Programming fundamentals</li>
                        <li>Digital citizenship</li>
                        <li>Online safety practices</li>
                    </ul>
                    
                    <p>This achievement demonstrates the growing commitment to digital education and the positive impact of collaborative efforts between government, educational institutions, and technology partners.</p>
                `,
                excerpt: "The national digital skills training program has successfully reached 10,000 students across Zimbabwe, providing essential technology education to the next generation.",
                category: "education",
                tags: ["Digital Skills", "Education", "Students"],
                isPublished: true,
                featured: false,
                imageUrl: "/digital-skills-training.jpg"
            }
        ]

        for (const article of newsArticles) {
            // Check if article already exists
            const existing = await prisma.newsPost.findFirst({
                where: {
                    title: article.title
                }
            })

            if (!existing) {
                const slugBase = article.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
                let slug = slugBase
                let counter = 1
                while (await prisma.newsPost.findUnique({ where: { slug } })) {
                    slug = `${slugBase}-${counter++}`
                }

                await prisma.newsPost.create({
                    data: {
                        ...article,
                        authorId: admin.id,
                        slug,
                        publishedAt: article.isPublished ? new Date() : null,
                        viewCount: Math.floor(Math.random() * 500)
                    }
                })
            }
        }
    }

    // Create sample forum posts
    if (educator && admin) {
        const forumPosts = [
            {
                title: "Welcome to the ICT Portal Discussion Forum",
                content: "Welcome everyone to our new discussion forum! This is a space for sharing ideas, asking questions, and collaborating on ICT-related topics. Feel free to start discussions about technology trends, programming challenges, or any ICT-related topics you'd like to explore.",
                authorId: admin.id,
                isPinned: true
            },
            {
                title: "Best Practices for Web Development in Zimbabwe",
                content: "I'd like to start a discussion about web development best practices that are particularly relevant to the Zimbabwean context. What frameworks and tools are you finding most effective? How do you handle challenges like limited bandwidth or older devices?",
                authorId: educator.id,
                isPinned: false
            },
            {
                title: "Cybersecurity Awareness in Local Businesses",
                content: "With the increasing digitization of businesses in Zimbabwe, cybersecurity has become a critical concern. What are the most common security threats you've encountered? How can we better educate local businesses about cybersecurity best practices?",
                authorId: educator.id,
                isPinned: false
            },
            {
                title: "Mobile App Development Opportunities",
                content: "The mobile app market in Zimbabwe is growing rapidly. What types of applications do you think would be most beneficial for our local communities? Are there specific problems that mobile apps could help solve?",
                authorId: educator.id,
                isPinned: false
            },
            {
                title: "Digital Skills Training Resources",
                content: "I'm looking for recommendations on digital skills training resources that are accessible and effective for beginners. What online courses, tutorials, or platforms have you found most helpful?",
                authorId: educator.id,
                isPinned: false
            }
        ]

        for (const post of forumPosts) {
            // Check if post already exists
            const existing = await prisma.forumPost.findFirst({
                where: {
                    title: post.title
                }
            })

            if (!existing) {
                await prisma.forumPost.create({
                    data: post
                })
            }
        }
    }

    // Create sample webinars/zoom meetings
    if (educator && admin) {
        const webinars = [
            {
                topic: "Introduction to Digital Literacy",
                scheduledFor: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                hostId: educator.id,
                zoomMeetingId: "sample-webinar-1",
                joinUrl: "https://zoom.us/j/123456789",
                startUrl: "https://zoom.us/s/123456789"
            },
            {
                topic: "Cybersecurity Best Practices Workshop",
                scheduledFor: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                hostId: admin.id,
                zoomMeetingId: "sample-webinar-2",
                joinUrl: "https://zoom.us/j/987654321",
                startUrl: "https://zoom.us/s/987654321"
            },
            {
                topic: "Python Programming for Beginners",
                scheduledFor: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
                hostId: educator.id,
                zoomMeetingId: "sample-webinar-3",
                joinUrl: "https://zoom.us/j/456789123",
                startUrl: "https://zoom.us/s/456789123"
            }
        ]

        for (const webinar of webinars) {
            // Check if webinar already exists
            const existing = await prisma.zoomMeeting.findFirst({
                where: {
                    topic: webinar.topic
                }
            })

            if (!existing) {
                await prisma.zoomMeeting.create({
                    data: webinar
                })
            }
        }
    }

    console.log("Seed completed with sample resources, news articles, forum posts, and webinars")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

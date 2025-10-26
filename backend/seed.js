import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './models/user.model.js'
import Post from './models/post.model.js'
import ConnectionRequest from './models/connectionRequest.model.js'
import Notification from './models/notification.model.js'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/linkedin_clone'

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('✅ MongoDB Connected for Seeding...')
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message)
    process.exit(1)
  }
}

const seedData = async () => {
  try {
    console.log('🧹 Clearing old data...')
    await User.deleteMany()
    await Post.deleteMany()
    await ConnectionRequest.deleteMany()
    await Notification.deleteMany()

    console.log('👥 Creating users...')
    const users = await User.insertMany([
      {
        name: 'Mohamed Samir',
        username: 'moesam',
        email: 'moe@example.com',
        password: 'hashedpassword1',
        headline: 'Full Stack Developer @OpenAI',
        location: 'Cairo, Egypt',
        about: 'Passionate about building scalable web apps with Node.js and React.',
        skills: ['JavaScript', 'Node.js', 'React', 'MongoDB'],
        experience: [
          {
            title: 'Backend Developer',
            company: 'Techify',
            startDate: new Date(2021, 4),
            endDate: new Date(2023, 10),
            description: 'Developed REST APIs and handled database optimization.',
          },
        ],
        education: [
          {
            school: 'Ain Shams University',
            fieldOfStudy: 'Computer Science',
            startYear: 2018,
            endYear: 2022,
          },
        ],
        profilePicture: 'https://randomuser.me/api/portraits/men/10.jpg',
      },
      {
        name: 'Sara Khaled',
        username: 'sarak',
        email: 'sara@example.com',
        password: 'hashedpassword2',
        headline: 'UI/UX Designer @Dribbble',
        location: 'Dubai, UAE',
        about: 'Designing smooth user experiences and creative interfaces.',
        skills: ['Figma', 'Adobe XD', 'Sketch', 'CSS'],
        profilePicture: 'https://randomuser.me/api/portraits/women/22.jpg',
      },
      {
        name: 'Omar Tarek',
        username: 'omart',
        email: 'omar@example.com',
        password: 'hashedpassword3',
        headline: 'Frontend Engineer @Google',
        location: 'Berlin, Germany',
        about: 'Love crafting performant web interfaces using Next.js and TypeScript.',
        skills: ['Next.js', 'TypeScript', 'Tailwind CSS'],
        profilePicture: 'https://randomuser.me/api/portraits/men/32.jpg',
      },
    ])

    console.log('🧾 Creating connection requests...')
    const connectionRequests = await ConnectionRequest.insertMany([
      { sender: users[0]._id, recipient: users[1]._id, status: 'accepted' },
      { sender: users[1]._id, recipient: users[2]._id, status: 'pending' },
      { sender: users[2]._id, recipient: users[0]._id, status: 'accepted' },
    ])

    // Add accepted connections to users
    users[0].connections.push(users[1]._id, users[2]._id)
    users[1].connections.push(users[0]._id)
    users[2].connections.push(users[0]._id)
    await Promise.all(users.map((u) => u.save()))

    console.log('📝 Creating posts...')
    const posts = await Post.insertMany([
      {
        author: users[0]._id,
        content: 'Just finished building my LinkedIn clone with Node.js and React! 🚀',
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
        likes: [users[1]._id, users[2]._id],
        comments: [
          {
            content: 'Amazing work! Would love to see the demo.',
            user: users[1]._id,
          },
        ],
      },
      {
        author: users[1]._id,
        content: 'Designing a new dashboard for a SaaS client. Minimalism is key! 🎨',
        image: 'https://images.unsplash.com/photo-1557683316-973673baf926',
        likes: [users[0]._id],
        comments: [
          {
            content: 'Looks awesome, keep it up!',
            user: users[2]._id,
          },
        ],
      },
      {
        author: users[2]._id,
        content: 'Frontend performance matters! Optimizing Next.js rendering times ⚡',
        likes: [users[0]._id, users[1]._id],
        comments: [
          {
            content: 'Totally agree. Lighthouse score FTW!',
            user: users[0]._id,
          },
        ],
      },
    ])

    console.log('🔔 Creating notifications...')
    await Notification.insertMany([
      {
        recipient: users[0]._id,
        type: 'like',
        relatedUser: users[1]._id,
        relatedPost: posts[0]._id,
      },
      {
        recipient: users[1]._id,
        type: 'comment',
        relatedUser: users[2]._id,
        relatedPost: posts[1]._id,
      },
      {
        recipient: users[2]._id,
        type: 'connectionAccepted',
        relatedUser: users[0]._id,
      },
    ])

    console.log('✅ Database seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding data:', error)
    process.exit(1)
  }
}

connectDB().then(seedData)

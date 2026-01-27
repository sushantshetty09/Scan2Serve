// Mock Firebase config for frontend-only deployment
const mockAuth = {
  currentUser: null,
  
  async createUserWithEmailAndPassword(email, password) {
    // Mock implementation
    const user = { uid: `user_${Date.now()}`, email }
    this.currentUser = user
    return { user }
  },
  
  async signInWithEmailAndPassword(email, password) {
    // Mock implementation - always return the first mock user
    const user = { uid: 'user1', email }
    this.currentUser = user
    return { user }
  },
  
  async signOut() {
    this.currentUser = null
  },
  
  onAuthStateChanged(callback) {
    // Simulate auth state change
    setTimeout(() => {
      callback(this.currentUser)
    }, 100)
    return () => {} // Unsubscribe function
  }
}

export const auth = mockAuth
export const db = {} // Mock Firestore
export const storage = {} // Mock Storage

export default {}

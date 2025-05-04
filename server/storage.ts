import { InsertUser, User, InsertMeeting, Meeting, InsertActionItem, ActionItem } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Meeting methods
  getMeetings(): Promise<Meeting[]>;
  getRecentMeetings(limit: number): Promise<Meeting[]>;
  getMeeting(id: number): Promise<Meeting | undefined>;
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  updateMeeting(id: number, meeting: Partial<InsertMeeting>): Promise<Meeting>;
  deleteMeeting(id: number): Promise<void>;
  
  // Action item methods
  getActionItem(id: number): Promise<ActionItem | undefined>;
  getActionItemsByMeeting(meetingId: number): Promise<ActionItem[]>;
  createActionItem(actionItem: InsertActionItem): Promise<ActionItem>;
  updateActionItem(id: number, actionItem: Partial<InsertActionItem>): Promise<ActionItem>;
  deleteActionItem(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private meetings: Map<number, Meeting>;
  private actionItems: Map<number, ActionItem>;
  private userIdCounter: number;
  private meetingIdCounter: number;
  private actionItemIdCounter: number;

  constructor() {
    this.users = new Map();
    this.meetings = new Map();
    this.actionItems = new Map();
    this.userIdCounter = 1;
    this.meetingIdCounter = 1;
    this.actionItemIdCounter = 1;
    
    // Add sample data
    this.addSampleData();
  }

  private addSampleData() {
    // Add a sample user
    const user = this.createUser({
      username: 'demo',
      password: 'password123'
    });

    // Add sample meetings
    this.createMeeting({
      title: 'Weekly Team Standup',
      date: new Date('2023-07-12T10:00:00Z'),
      duration: 32 * 60, // 32 minutes
      status: 'completed',
      transcription: 'Alex: Let\'s begin our weekly standup. Can everyone share their progress?\nJessica: I\'ve finished the design for the homepage and I\'m waiting for feedback.\nMark: I\'m still working on the API integration. We have some issues with authentication.\nAlex: Thanks for the updates. Jessica, I\'ll review your designs today. Mark, do you need any help with the API?\nMark: Yes, I might need Tom to help me debug the authentication issue.\nAlex: Ok, let\'s schedule a session with Tom for tomorrow. Also, we need to update our project timeline by Friday. Can everyone make sure their tasks are up to date?\nJessica: Yes, I can do that.\nAlex: Great, and Jessica, let\'s schedule a design review for next week.\nJessica: Sounds good, I\'ll send out an invite.',
      summary: 'The team discussed progress on ongoing projects. Jessica has completed homepage designs pending review. Mark is experiencing authentication issues with API integration and needs Tom\'s assistance. Action items include updating the project timeline by Friday and scheduling a design review with Jessica.',
      userId: user.id
    });

    this.createMeeting({
      title: 'Product Roadmap Discussion',
      date: new Date('2023-07-10T14:00:00Z'),
      duration: 47 * 60, // 47 minutes
      status: 'completed',
      transcription: 'Sarah: Welcome to our product roadmap discussion. Today we\'ll be planning our Q3 priorities.\nJohn: Based on user feedback, I think we should focus on performance improvements.\nMaria: I agree, but we also need to consider the new feature requests from our enterprise customers.\nSarah: Good points. Let\'s balance both. John, can you research what our competitors are doing in terms of performance?\nJohn: Sure, I\'ll prepare a report by next Monday.\nSarah: Great. Maria, please prepare a document outlining the Q3 milestones so we can share it with the team.\nMaria: Will do. Should I include timelines for each feature?\nSarah: Yes, that would be helpful.',
      summary: 'The team discussed Q3 priorities, weighing performance improvements against new feature requests from enterprise customers. The team decided to balance both concerns and assigned research and documentation tasks.',
      userId: user.id
    });

    // Add sample action items
    this.createActionItem({
      text: 'Update project timeline by Friday',
      completed: false,
      meetingId: 1
    });

    this.createActionItem({
      text: 'Schedule design review with Jessica',
      completed: false,
      meetingId: 1
    });

    this.createActionItem({
      text: 'Research competitor features',
      completed: false,
      meetingId: 2
    });

    this.createActionItem({
      text: 'Prepare Q3 milestone document',
      completed: false,
      meetingId: 2
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { ...userData, id };
    this.users.set(id, user);
    return user;
  }

  // Meeting methods
  async getMeetings(): Promise<Meeting[]> {
    return Array.from(this.meetings.values()).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getRecentMeetings(limit: number): Promise<Meeting[]> {
    return Array.from(this.meetings.values())
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  async getMeeting(id: number): Promise<Meeting | undefined> {
    return this.meetings.get(id);
  }

  async createMeeting(meetingData: InsertMeeting): Promise<Meeting> {
    const id = this.meetingIdCounter++;
    const meeting: Meeting = { ...meetingData, id };
    this.meetings.set(id, meeting);
    return meeting;
  }

  async updateMeeting(id: number, meetingData: Partial<InsertMeeting>): Promise<Meeting> {
    const meeting = this.meetings.get(id);
    if (!meeting) {
      throw new Error(`Meeting with id ${id} not found`);
    }
    
    const updatedMeeting: Meeting = { ...meeting, ...meetingData };
    this.meetings.set(id, updatedMeeting);
    return updatedMeeting;
  }

  async deleteMeeting(id: number): Promise<void> {
    if (!this.meetings.has(id)) {
      throw new Error(`Meeting with id ${id} not found`);
    }
    
    this.meetings.delete(id);
  }

  // Action item methods
  async getActionItem(id: number): Promise<ActionItem | undefined> {
    return this.actionItems.get(id);
  }

  async getActionItemsByMeeting(meetingId: number): Promise<ActionItem[]> {
    return Array.from(this.actionItems.values())
      .filter(item => item.meetingId === meetingId);
  }

  async createActionItem(actionItemData: InsertActionItem): Promise<ActionItem> {
    const id = this.actionItemIdCounter++;
    const actionItem: ActionItem = { ...actionItemData, id };
    this.actionItems.set(id, actionItem);
    return actionItem;
  }

  async updateActionItem(id: number, actionItemData: Partial<InsertActionItem>): Promise<ActionItem> {
    const actionItem = this.actionItems.get(id);
    if (!actionItem) {
      throw new Error(`Action item with id ${id} not found`);
    }
    
    const updatedActionItem: ActionItem = { ...actionItem, ...actionItemData };
    this.actionItems.set(id, updatedActionItem);
    return updatedActionItem;
  }

  async deleteActionItem(id: number): Promise<void> {
    if (!this.actionItems.has(id)) {
      throw new Error(`Action item with id ${id} not found`);
    }
    
    this.actionItems.delete(id);
  }
}

export const storage = new MemStorage();

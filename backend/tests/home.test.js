const request = require('supertest');
const app = require('../src/server');

describe('Home Endpoints', () => {
  describe('GET /api/home', () => {
    it('should return home page content', async () => {
      const response = await request(app)
        .get('/api/home')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('content');
      expect(response.body.data).toHaveProperty('upcomingEvents');
      expect(response.body.data).toHaveProperty('quickLinks');
      expect(response.body.data).toHaveProperty('contactInfo');
    });
  });

  describe('GET /api/home/events', () => {
    it('should return upcoming events', async () => {
      const response = await request(app)
        .get('/api/home/events')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should limit events based on query parameter', async () => {
      const response = await request(app)
        .get('/api/home/events?limit=2')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(2);
    });
  });

  describe('GET /api/home/quick-links', () => {
    it('should return quick links', async () => {
      const response = await request(app)
        .get('/api/home/quick-links')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Protected Routes', () => {
    let adminToken;

    beforeEach(async () => {
      // Create admin user and get token
      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'admin@test.com',
          password: 'password123',
          firstName: 'Admin',
          lastName: 'User',
        });

      adminToken = adminResponse.body.token;
    });

    describe('PUT /api/home/content', () => {
      it('should require authentication', async () => {
        const response = await request(app)
          .put('/api/home/content')
          .send({
            bannerHeadline: 'Test Headline',
            bannerIntro: 'Test Intro',
          })
          .expect(401);

        expect(response.body.success).toBe(false);
      });

      it('should validate required fields', async () => {
        const response = await request(app)
          .put('/api/home/content')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({})
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error).toBe('Validation failed');
      });
    });

    describe('POST /api/home/events', () => {
      it('should create event with valid data', async () => {
        const eventData = {
          title: 'Test Event',
          description: 'Test Description',
          date: new Date().toISOString(),
        };

        const response = await request(app)
          .post('/api/home/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(eventData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe(eventData.title);
      });

      it('should require authentication', async () => {
        const response = await request(app)
          .post('/api/home/events')
          .send({
            title: 'Test Event',
            description: 'Test Description',
            date: new Date().toISOString(),
          })
          .expect(401);

        expect(response.body.success).toBe(false);
      });
    });
  });
});

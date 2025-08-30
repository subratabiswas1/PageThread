# 🧵 PageThread - Social Commentary Chrome Extension

PageThread is a **Chrome extension** that adds a **social commentary layer** on any webpage, enabling users to share thoughts, vote, and engage in discussions without leaving the site.  

Built with **JavaScript**, **Supabase**, and **PostgreSQL**, it delivers a smooth in-browser experience using Chrome’s **Side Panel API**.

---

## 🚀 Features
- 💬 **Comment on any webpage** in real-time  
- 🔗 **URL-specific threads** (each page has its own discussion space)  
- ⚡ **Supabase + PostgreSQL backend** for scalable data management  
- 📊 **Sorting & filtering** options:  
  - Recent  
  - Top-voted  
  - My comments  
- 📌 **Chrome Side Panel integration** so discussions don’t disrupt browsing  
- 🔒 User authentication & votes stored securely  

---

## 🛠️ Tech Stack
- **Frontend**: JavaScript, HTML, CSS  
- **Backend**: Supabase (with PostgreSQL)  
- **Browser APIs**: Chrome Side Panel API, Extension APIs  

---

## 📂 Project Structure
```

PageThread/
│── vendor/supabase/umd/     # Supabase client library
│── background.js            # Background service worker
│── manifest.json            # Chrome extension manifest
│── sidepanel.html           # Side panel UI
│── sidepanel.js             # Side panel logic

````

---

## ⚙️ Installation & Setup
1. Clone this repository:
   ```bash
   git clone https://github.com/your-username/PageThread.git
   cd PageThread


2. Open **Chrome** and go to:

   ```
   chrome://extensions/
   ```

3. Enable **Developer mode** (top right).

4. Click **"Load unpacked"** and select the project folder.

5. The extension will now be available in your browser.

---

## 📸 Demo

Here’s how PageThread looks in action:

![Demo](demo.png)

---

## 📈 Future Enhancements

* 🔔 Real-time notifications for replies
* 🌐 Cross-browser support (Firefox, Edge)
* 🎨 Rich text / media embedding in comments
* 🧑‍🤝‍🧑 User profiles & badges

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork the repo, open issues, or submit PRs.

---

## 👨‍💻 Author

**Subrata Biswas**
[GitHub](https://github.com/subratabiswas1) | [LinkedIn](#)

```

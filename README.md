<p align="center">
  <a href="https://ashabajasper.dev">
    <picture>
      <source media="(max-width: 600px)" srcset="./assets/hero-mobile.svg" />
      <img width="100%" src="./assets/hero.svg" alt="Ashaba Joshua Jasper. Data scientist and ML engineer. Kampala, Uganda." />
    </picture>
  </a>
</p>

I build machine learning and data projects that start with a question and show the working: the data, the method, the result and the limits. I co-founded [Persmon Technologies](https://persmontechnologies.com), a software company in Kampala, and I founded [Learnnovate](https://github.com/Learnnovate-Africa), a non-profit that teaches technology skills. I have a First Class degree in computer science.

[Portfolio](https://ashabajasper.dev) · [Project deep dives](https://ashabajasper.github.io/AshabaJasper/) · [LinkedIn](https://www.linkedin.com/in/ashaba-jasper-joshua/) · [Email](mailto:ashabajasper@gmail.com)

## ML and data projects

### Pearl AI: answers about Uganda's districts, with every number checked

A question-answering assistant for Uganda's districts that only answers from the site's own data, and checks every number before it shows an answer. It is part of [Pearl Insights](https://pearl-insights.org), Uganda's civic data atlas. It is live, and I am the sole designer and engineer.

1. **Guard** strips personal data and rejects prompt injection.
2. **Router** matches the district, indicator and service. Off-topic questions are refused with no model call.
3. **Retrieval** picks only the records the question needs. It uses rules, with no embeddings and no vector database.
4. **Model** makes one Gemini call with a JSON schema.
5. **Judge** is fixed code. It requires every figure in the draft to match the records. Unsupported facts are removed, or the answer is refused.

The evaluation runs 56 golden questions offline with no API key. A correct draft must pass the judge, and a draft with invented numbers must fail. The data covers the 2024 census, mapped public services and government budgets. The budget pipeline sums 27,658 line items and matches the official total to within UGX 115.

Node, Fastify, Gemini API, React, Vite

[Live](https://pearl-insights.org/ai) · [Site](https://pearl-insights.org)

### Four open source projects

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ashabajasper.github.io/AshabaJasper/quorumbench/"><img width="100%" src="./assets/quorumbench.png" alt="QuorumBench demo" /></a>
      <h3>Does a committee of models beat one model that is allowed to say &quot;not sure&quot;?</h3>
      <p><strong>QuorumBench.</strong> Three text classifiers vote on real banking support questions. The committee and the best single model may each pass their least certain questions to a person, and they are compared at the same workload.</p>
      <!-- result:quorumbench -->
      <p><strong>Result:</strong> no measurable gain. With both handling 220 of 240 questions, the committee gets 211 right and the best single model gets 212. The 95% interval for the gap is -4 to +3 answers.</p>
      <p>Python, scikit-learn, TypeScript, React</p>
      <p><a href="https://ashabajasper.github.io/AshabaJasper/quorumbench/">Demo</a> · <a href="https://ashabajasper.github.io/AshabaJasper/how/quorumbench/">How it works</a> · <a href="https://github.com/AshabaJasper/quorumbench">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ashabajasper.github.io/AshabaJasper/shelfcast/"><img width="100%" src="./assets/shelfcast.png" alt="Shelfcast demo" /></a>
      <h3>Would a smarter forecast have beaten &quot;same as last week&quot;?</h3>
      <p><strong>Shelfcast.</strong> Week-by-week demand forecasts on a year of real retail sales, tested the way they would be used: only the past is visible, and a simple rule is the bar to beat.</p>
      <!-- result:shelfcast -->
      <p><strong>Result:</strong> the model beats &quot;same as last week&quot; in 4 of 8 product groups and the best simple rule in 2 of 8. Only the bags result is beyond chance, and it does not hold under a stricter rule for cancelled orders.</p>
      <p>Python, scikit-learn, TypeScript, React</p>
      <p><a href="https://ashabajasper.github.io/AshabaJasper/shelfcast/">Demo</a> · <a href="https://ashabajasper.github.io/AshabaJasper/how/shelfcast/">How it works</a> · <a href="https://github.com/AshabaJasper/shelfcast">Code</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ashabajasper.github.io/AshabaJasper/spanrelay/"><img width="100%" src="./assets/spanrelay.png" alt="SpanRelay demo" /></a>
      <h3>Which step made the service slow?</h3>
      <p><strong>SpanRelay.</strong> Finds the slow step in traces recorded from a small Python service that was broken on purpose. It measures the wait most requests stay under, the share that failed and how fast the failures use up the error budget.</p>
      <!-- result:spanrelay -->
      <p><strong>Result:</strong> the &quot;recognise text&quot; step took 124 ms in ordinary requests and 1.01 s in the slowest 5%. 240 of 3,212 requests failed, and the analysis names the step without being told when the fault was on.</p>
      <p>Python, FastAPI, OpenTelemetry, TypeScript, React</p>
      <p><a href="https://ashabajasper.github.io/AshabaJasper/spanrelay/">Demo</a> · <a href="https://ashabajasper.github.io/AshabaJasper/how/spanrelay/">How it works</a> · <a href="https://github.com/AshabaJasper/spanrelay">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ashabajasper.github.io/AshabaJasper/tillmatch/"><img width="100%" src="./assets/tillmatch.png" alt="TillMatch demo" /></a>
      <h3>Why is the payout UGX&nbsp;1,500 short?</h3>
      <p><strong>TillMatch.</strong> Matches shop receipts against mobile money payouts in whole shillings and explains every gap.</p>
      <!-- result:tillmatch -->
      <p><strong>Result:</strong> on the generated sample week, 58 of 64 references are cleared by the rules and 6 are left for a person, with UGX 70,000 short and UGX 37,500 over.</p>
      <p>TypeScript, React, SQLite</p>
      <p><a href="https://ashabajasper.github.io/AshabaJasper/tillmatch/">Demo</a> · <a href="https://ashabajasper.github.io/AshabaJasper/how/tillmatch/">How it works</a> · <a href="https://github.com/AshabaJasper/tillmatch">Code</a></p>
    </td>
  </tr>
</table>

## Built for real organisations

- [Pearl Insights](https://ashabajasper.dev/work/pearl-insights): maps Uganda's census data, budgets and public services by district.
- [Hotel Management System](https://ashabajasper.dev/work/hms): room bookings, housekeeping and mobile money payments.
- [Operations Management System](https://ashabajasper.dev/work/oms): a shared workspace for approvals, invoices and payroll.
- [Uganda Bookshop](https://ashabajasper.dev/work/uganda-bookshop): search the catalogue, buy books and track orders.

[47 projects through Persmon Technologies](https://ashabajasper.dev/work)

## Teaching and community

- **Learnnovate**, Founder and Program Director. The non-profit has reached 200+ learners across multiple schools.
- **Google Developer Student Club Lead**, 2022 to 2023. I led 100+ students through workshops on ML, Python, TensorFlow and cloud. Top 100 in Africa, Google Developer Community for Machine Learning and Cloud.
- **BSc Computer Science**, First Class Honours, GPA 4.62/5.0, Uganda Christian University, 2024.

## Writing

- [Recognising handwritten letters with a CNN and OpenCV, then making it production ready](https://blog.ashabajasper.dev/handwritten-letter-recognition-cnn-opencv)
- [Making double bookings impossible: the database guard inside Persmon HMS](https://blog.ashabajasper.dev/making-double-bookings-impossible-in-hms)
- [Six lessons from building websites for Ugandan businesses and NGOs](https://blog.ashabajasper.dev/lessons-from-building-websites-for-ugandan-businesses)

## Toolbox

- **Data and ML:** Python, scikit-learn, PyTorch, TensorFlow, PostgreSQL, MySQL, SQLite
- **Web and mobile:** TypeScript, React, Next.js, Node.js, FastAPI, Django, Java, Spring, Flutter
- **Running it:** Docker, GitHub Actions, Linux, Azure, Firebase, Supabase

<details>
<summary><strong>15 browser apps and games</strong></summary>

- **Business tools:** [Delivery Route Planner](https://delivery-route-planner-ashaba.vercel.app/), [Safari Quote Builder](https://safari-quote-builder-ashaba.vercel.app/), [Cabinet Cut Planner](https://cabinet-cut-planner-ashaba.vercel.app/), [Event Rental Manager](https://event-rental-manager-ashaba.vercel.app/), [Stock Reorder Planner](https://stock-reorder-planner-ashaba.vercel.app/)
- **Games and sport:** [Boda Delivery 3D](https://boda-delivery-3d-ashaba.vercel.app/), [Bridge Builder](https://bridge-builder-ashaba.vercel.app/), [Flight Challenge 3D](https://flight-challenge-3d-ashaba.vercel.app/), [Football Tactics Board](https://football-tactics-board-ashaba.vercel.app/), [Island Mini Golf 3D](https://island-mini-golf-3d-ashaba.vercel.app/)
- **Creative and data tools:** [Room Planner 3D](https://room-planner-3d-ashaba.vercel.app/), [Beat Sequencer](https://beat-sequencer-ashaba.vercel.app/), [CSV Compare](https://csv-compare-ashaba.vercel.app/), [Subtitle Editor](https://subtitle-editor-ashaba.vercel.app/), [Vector Drawing Editor](https://vector-drawing-editor-ashaba.vercel.app/)

[Open the gallery](https://practical-web-apps-ashaba.vercel.app/)

</details>

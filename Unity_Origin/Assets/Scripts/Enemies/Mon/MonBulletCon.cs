using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MonBulletCon : MonoBehaviour
{
    private float timer = 2f;
    [SerializeField] private float moveSpeed;

    private MonBulletList bulletList;

    private void Awake()
    {
        bulletList = transform.parent.GetComponent<MonBulletList>();
    }

    private void OnEnable()
    {
        transform.position = bulletList.onMonBulletPos.position;
        transform.rotation = bulletList.onMonBulletPos.rotation;
    }

    private void Update()
    {
        if (!Setting.set.onPause)
        {
            timer -= Time.deltaTime;

            if (timer <= 0f)
                gameObject.SetActive(false);
        }
    }

    private void FixedUpdate()
    {
        if (!Setting.set.onPause)
            transform.Translate(Vector2.down * moveSpeed * Time.fixedDeltaTime);
    }

    private void OnTriggerEnter2D(Collider2D collision)
    {
        if (transform.position.y > -7f && transform.position.y < 7f && transform.position.x > -8f && transform.position.x < 8f)
        {
            if (collision.tag == "Player")
                gameObject.SetActive(false);
        }
    }

    private void OnDisable()
    {
        bulletList.monBullets.Add(gameObject);
        timer = 2f;
    }
}

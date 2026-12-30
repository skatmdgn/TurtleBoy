using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Mon6Con : MonoBehaviour
{
    [HideInInspector]
    public bool pattern = false;
    public bool big;
    private bool onPause = false;

    [Header("0: Up, 1: Down, 2: Left, 3: Right")]
    public int loc;
    private float timer = 0f;
    public float speed;

    private float start;
    private float fin;
    private float shoot;

    private Vector3 pos;
    public CircleCollider2D col;
    public MonBulletList bulletList;
    public Mon6Pattern mon6Pattern;

    private void Awake()
    {
        pos = transform.position;

        switch (loc)
        {
            case 0: //Up
                if (big)
                {
                    start = 8.5f;
                    fin = -8.5f;
                    break;
                }
                start = 7.5f;
                fin = -7.5f;
                shoot = 6.5f;
                break;
            case 1: //Down
                if (big)
                {
                    start = -8.5f;
                    fin = 8.5f;
                    break;
                }
                start = -7.5f;
                fin = 7.5f;
                shoot = -6.5f;
                break;
            case 2: //Left
                if (big)
                {
                    start = -9.5f;
                    fin = 9.5f;
                    break;
                }
                start = -8.5f;
                fin = 8.5f;
                shoot = -7.5f;
                break;
            case 3: //Right
                if (big)
                {
                    start = 9.5f;
                    fin = -9.5f;
                    break;
                }
                start = 8.5f;
                fin = -8.5f;
                shoot = 7.5f;
                break;
        }
    }

    private void FixedUpdate()
    {
        if (!Setting.set.onPause && !onPause)
        {
            switch (loc)
            {
                case 0:
                case 1:
                    Move(transform.position.y);
                    break;
                case 2:
                case 3:
                    Move(transform.position.x);
                    break;
            }
        } 
    }

    private void OnTriggerEnter2D(Collider2D collision)
    {
        if (collision.tag == "Player" || collision.tag == "PlyBullet")
            gameObject.SetActive(false);
    }

    private void OnDisable()
    {
        col.enabled = false;
        transform.position = pos;
        --mon6Pattern.monCount;

        if (mon6Pattern.monCount == 0)
            Setting.set.endMon = true;

        if (onPause)
            onPause = false;

        if (pattern)
            pattern = false;
    }

    private void Move(float i)
    {
        transform.Translate(Vector2.down * speed * Time.fixedDeltaTime);

        switch (loc)
        {
            case 0: //Up
            case 3: //Right
                if (!col.enabled && i < start)
                    col.enabled = true;
                if (pattern && i <= shoot)
                    StartCoroutine(ShootPattern());
                if (i <= fin)
                    gameObject.SetActive(false);
                break;
            case 1: //Down
            case 2: //Left
                if (!col.enabled && i > start)
                    col.enabled = true;
                if (pattern && i >= shoot)
                    StartCoroutine(ShootPattern());
                if (i >= fin)
                    gameObject.SetActive(false);
                break;
        }
    }

    private IEnumerator ShootPattern()
    {
        pattern = false;
        onPause = true;

        bulletList.onMonBulletPos = transform.GetChild(0);
        bulletList.onBullet();
        bulletList.onMonBulletPos = transform.GetChild(1);
        bulletList.onBullet();

        while (timer < 1.5f)
        {
            if (!Setting.set.onPause)
                timer += Time.deltaTime;

            yield return null;
        }

        timer = 0f;
        onPause = false;
    }
}

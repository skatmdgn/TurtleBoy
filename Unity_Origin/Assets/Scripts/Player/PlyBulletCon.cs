using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlyBulletCon : MonoBehaviour
{
    private int maxBounce;
    //private float timer = 2f;
    [SerializeField] private float moveSpeed;
    private float moveDist;
    private float distToHit;

    private Vector2 dir = Vector2.zero;
    private Vector2 normal = Vector2.zero;
    private Vector2 pos = Vector2.zero;

    private RaycastHit2D hit;
    private Rigidbody2D rigi;
    private CircleCollider2D col;

    private PlyBulletList bulletList;

    private void Awake()
    {
        bulletList = transform.parent.GetComponent<PlyBulletList>();
        rigi = GetComponent<Rigidbody2D>();
        col = GetComponent<CircleCollider2D>();
    }

    private void OnEnable()
    {
        transform.position = bulletList.onPlyBulletPos.position;
        transform.rotation = bulletList.onPlyBulletPos.rotation;

        rigi.position = bulletList.onPlyBulletPos.position;
        dir = bulletList.onPlyBulletPos.up.normalized;
    }

    private void Update()
    {
        if (!Setting.set.onPause)
        {
            //timer -= Time.deltaTime;

            //if (timer <= 0f)
                //gameObject.SetActive(false);
        }
    }

    private void FixedUpdate()
    {
        if (!Setting.set.onPause)
        {
            moveDist = moveSpeed * Time.fixedDeltaTime;
            MoveAndReflect(moveDist);
        }
            //rigi.MovePosition(rigi.position + dir * moveSpeed * Time.fixedDeltaTime);
    }

    private void MoveAndReflect(float remainingDist)
    {
        maxBounce = 3;

        while (remainingDist > 0.001f && maxBounce-- > 0)
        {
            hit = Physics2D.CircleCast(rigi.position, col.radius, dir, remainingDist, 8);

            if (hit.collider != null && hit.collider.CompareTag("Wall"))
            {
                distToHit = Mathf.Max(0f, hit.distance);
                rigi.position += dir * distToHit;
                remainingDist -= distToHit;

                normal = hit.normal;
                dir = Vector2.Reflect(dir, normal).normalized;

                if (Vector2.Angle(dir, normal) > 75f)
                    dir = Vector2.Lerp(dir, normal, 0.3f).normalized;

                rigi.position += normal * 0.01f;
            }
            else
            {
                rigi.position += dir * remainingDist;
                remainingDist = 0f;
            }
        }

        ClampPositionAndBounce();

        transform.position = rigi.position;
        transform.up = dir;
    }

    private void ClampPositionAndBounce()
    {
        pos = rigi.position;

        if (pos.x <= -8f)
        {
            pos.x = -8f + 0.02f;
            dir.x = Mathf.Abs(dir.x);
        }
        else if (pos.x >= 8f)
        {
            pos.x = 8f - 0.02f;
            dir.x = -Mathf.Abs(dir.x);
        }

        if (pos.y <= -7f)
        {
            pos.y = -7f + 0.02f;
            dir.y = Mathf.Abs(dir.y);
        }
        else if (pos.y >= 7f)
        {
            pos.y = 7f - 0.02f;
            dir.y = -Mathf.Abs(dir.y);
        }

        rigi.position = pos;
        dir = dir.normalized;
    }

    private void OnTriggerEnter2D(Collider2D collision)
    {
        if (transform.position.y > -7f && transform.position.y < 7f && transform.position.x > -8f && transform.position.x < 8f)
        {
            if (collision.CompareTag("Mon"))
                gameObject.SetActive(false);
        }
    }

    private void OnDisable()
    {
        bulletList.plyBullets.Add(gameObject);
        //timer = 2f;
    }
}

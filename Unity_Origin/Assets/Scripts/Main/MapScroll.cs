using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MapScroll : MonoBehaviour
{
    [HideInInspector] public bool endMon = false;

    private List<Transform> tr = new List<Transform>();

    private Transform tmp = null;
    private Vector3 moveY = new Vector3(0f, 15f, 0f);
    public float speed;

    private void Start()
    {
        for (int i = 0; i < transform.childCount; ++i)
            tr.Add(transform.GetChild(i).transform);
    }

    private void Update()
    {
        if (!Setting.set.onPause)
        {
            tr[0].Translate(Vector2.down * speed * Time.deltaTime);
            tr[1].Translate(Vector2.down * speed * Time.deltaTime);

            if (endMon)
            {
                if (tr[1].position.y <= -15f)
                    gameObject.SetActive(false);
            }
            else if (tr[0].position.y <= -15f)
            {
                tr[0].position = tr[1].position + moveY;
                tmp = tr[0];
                tr[0] = tr[1];
                tr[1] = tmp;
            }
        }
    }
}
